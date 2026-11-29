import AVFoundation
import CarPlay
import Foundation
import MediaPlayer
import UIKit

private struct CarPlayLinkItem: Codable {
  let id: String
  let title: String
  let url: String
}

private struct CarPlaySyncPayload: Codable {
  let language: String
  let splitViewEnabled: Bool
  let adBlockerEnabled: Bool
  let speedDial: [CarPlayLinkItem]
  let bookmarks: [CarPlayLinkItem]
}

@MainActor
@objc(CarPlaySceneDelegate)
final class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
  private static let syncDefaultsKey = "paivate.carplay.sync.v1"
  private static let syncNotificationName = Notification.Name("PaiVateCarPlayDataDidUpdate")
  private static let maxItemsPerSection = 12

  private var interfaceController: CPInterfaceController?
  private var speedDialTemplate: CPListTemplate?
  private var bookmarksTemplate: CPListTemplate?
  private var statusTemplate: CPInformationTemplate?
  private var syncObserver: NSObjectProtocol?

  private var isAudioEntitlement: Bool {
    let raw = Bundle.main.object(forInfoDictionaryKey: "PaiVateCarPlayEntitlement") as? String
    return (raw ?? "com.apple.developer.carplay-audio") == "com.apple.developer.carplay-audio"
  }

  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didConnect interfaceController: CPInterfaceController
  ) {
    self.interfaceController = interfaceController
    if isAudioEntitlement {
      configureAudioSession()
    }

    let rootTemplate = buildRootTemplate()
    interfaceController.setRootTemplate(rootTemplate, animated: true, completion: nil)

    syncObserver = NotificationCenter.default.addObserver(
      forName: Self.syncNotificationName,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      Task { @MainActor in
        self?.refreshTemplatesFromStore()
      }
    }
  }

  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didDisconnectInterfaceController interfaceController: CPInterfaceController
  ) {
    if let observer = syncObserver {
      NotificationCenter.default.removeObserver(observer)
      syncObserver = nil
    }
    self.interfaceController = nil
    self.speedDialTemplate = nil
    self.bookmarksTemplate = nil
    self.statusTemplate = nil
  }

  private func configureAudioSession() {
    do {
      let session = AVAudioSession.sharedInstance()
      try session.setCategory(.playback, mode: .default, options: [.allowAirPlay])
      try session.setActive(true)
    } catch {
      // Keep CarPlay scene alive even if audio session activation is deferred
    }
  }

  private func loadPayload() -> CarPlaySyncPayload {
    if let json = UserDefaults.standard.string(forKey: Self.syncDefaultsKey),
       let data = json.data(using: .utf8),
       let decoded = try? JSONDecoder().decode(CarPlaySyncPayload.self, from: data) {
      return decoded
    }

    return CarPlaySyncPayload(
      language: "th",
      splitViewEnabled: false,
      adBlockerEnabled: true,
      speedDial: [
        CarPlayLinkItem(id: "sd_youtube", title: "YouTube", url: "https://m.youtube.com"),
        CarPlayLinkItem(id: "sd_googlemaps", title: "Google Maps", url: "https://www.google.com/maps"),
        CarPlayLinkItem(id: "sd_google", title: "Google", url: "https://www.google.com"),
      ],
      bookmarks: []
    )
  }

  private func buildRootTemplate() -> CPTemplate {
    let payload = loadPayload()
    let isThai = payload.language != "en"

    let speedDialList = CPListTemplate(
      title: "PaiVate",
      sections: buildSpeedDialSections(payload: payload)
    )
    speedDialList.tabTitle = isThai ? "ทางลัด" : "Speed Dial"
    speedDialList.tabImage = UIImage(systemName: "star.fill")
    self.speedDialTemplate = speedDialList

    let bookmarksList = CPListTemplate(
      title: isThai ? "บุ๊กมาร์ก" : "Bookmarks",
      sections: buildBookmarksSections(payload: payload)
    )
    bookmarksList.tabTitle = isThai ? "บุ๊กมาร์ก" : "Bookmarks"
    bookmarksList.tabImage = UIImage(systemName: "bookmark.fill")
    self.bookmarksTemplate = bookmarksList

    if isAudioEntitlement {
      let nowPlayingTab = CPNowPlayingTemplate.shared
      nowPlayingTab.tabTitle = isThai ? "กำลังเล่น" : "Now Playing"
      nowPlayingTab.tabImage = UIImage(systemName: "play.circle.fill")
      return CPTabBarTemplate(templates: [speedDialList, bookmarksList, nowPlayingTab])
    }

    let infoTab = buildStatusTemplate(payload: payload)
    self.statusTemplate = infoTab
    return CPTabBarTemplate(templates: [speedDialList, bookmarksList, infoTab])
  }

  private func refreshTemplatesFromStore() {
    let payload = loadPayload()
    speedDialTemplate?.updateSections(buildSpeedDialSections(payload: payload))
    bookmarksTemplate?.updateSections(buildBookmarksSections(payload: payload))
    if let statusTemplate {
      statusTemplate.items = buildStatusItems(payload: payload)
    }
  }

  private func buildSpeedDialSections(payload: CarPlaySyncPayload) -> [CPListSection] {
    let isThai = payload.language != "en"
    let speedDialItems = payload.speedDial
      .prefix(Self.maxItemsPerSection)
      .map { entry -> CPListItem in
        let host = URL(string: entry.url)?.host?.replacingOccurrences(of: "www.", with: "") ?? entry.url
        let item = CPListItem(
          text: entry.title,
          detailText: host,
          image: UIImage(systemName: "globe")
        )
        item.handler = { [weak self] _, completion in
          self?.openDeepLink(actionPath: "open", queryItems: [URLQueryItem(name: "url", value: entry.url)])
          completion()
        }
        return item
      }

    let speedDialSection = CPListSection(
      items: speedDialItems,
      header: isThai ? "ทางลัดเว็บโปรด" : "Speed Dial",
      sectionIndexTitle: nil
    )

    let splitItem = CPListItem(
      text: isThai ? "สลับโหมดแบ่ง 2 จอ (Split Screen)" : "Toggle Split Screen",
      detailText: payload.splitViewEnabled
        ? (isThai ? "สถานะ: เปิดอยู่ · แตะเพื่อปิด" : "Active · tap to disable")
        : (isThai ? "สถานะ: ปิดอยู่ · แตะเพื่อเปิดบน iPhone" : "Off · tap to enable on iPhone"),
      image: UIImage(systemName: "rectangle.split.2x1")
    )
    splitItem.handler = { [weak self] _, completion in
      self?.openDeepLink(actionPath: "action", queryItems: [URLQueryItem(name: "name", value: "toggle_split")])
      completion()
    }

    var quickItems: [CPListItem] = [splitItem]

    if isAudioEntitlement {
      let nowPlayingItem = CPListItem(
        text: isThai ? "กำลังเล่น / Now Playing" : "Now Playing",
        detailText: isThai
          ? "ควบคุมเสียงสื่อที่เปิดใน PaiVate บน iPhone"
          : "Control web media currently playing in PaiVate",
        image: UIImage(systemName: "headphones")
      )
      nowPlayingItem.handler = { [weak self] _, completion in
        self?.interfaceController?.pushTemplate(CPNowPlayingTemplate.shared, animated: true, completion: nil)
        completion()
      }
      quickItems.insert(nowPlayingItem, at: 0)
    }

    let quickSection = CPListSection(
      items: quickItems,
      header: isThai ? "คำสั่งด่วน" : "Quick Actions",
      sectionIndexTitle: nil
    )

    return [speedDialSection, quickSection]
  }

  private func buildBookmarksSections(payload: CarPlaySyncPayload) -> [CPListSection] {
    let isThai = payload.language != "en"

    if payload.bookmarks.isEmpty {
      let emptyItem = CPListItem(
        text: isThai ? "ยังไม่มีบุ๊กมาร์ก" : "No bookmarks yet",
        detailText: isThai
          ? "เพิ่มบุ๊กมาร์กใน PaiVate บน iPhone แล้วรายการจะซิงก์มาที่นี่อัตโนมัติ"
          : "Add bookmarks in PaiVate on iPhone to sync them here automatically",
        image: UIImage(systemName: "bookmark")
      )
      return [CPListSection(items: [emptyItem])]
    }

    let bookmarkItems = payload.bookmarks
      .prefix(Self.maxItemsPerSection)
      .map { entry -> CPListItem in
        let host = URL(string: entry.url)?.host?.replacingOccurrences(of: "www.", with: "") ?? entry.url
        let item = CPListItem(
          text: entry.title,
          detailText: host,
          image: UIImage(systemName: "bookmark.fill")
        )
        item.handler = { [weak self] _, completion in
          self?.openDeepLink(actionPath: "open", queryItems: [URLQueryItem(name: "url", value: entry.url)])
          completion()
        }
        return item
      }

    return [
      CPListSection(
        items: bookmarkItems,
        header: isThai ? "บุ๊กมาร์กที่บันทึกไว้" : "Saved Bookmarks",
        sectionIndexTitle: nil
      )
    ]
  }

  private func buildStatusItems(payload: CarPlaySyncPayload) -> [CPInformationItem] {
    let isThai = payload.language != "en"
    return [
      CPInformationItem(
        title: isThai ? "แบ่ง 2 จอ (Split Screen)" : "Split Screen",
        detail: payload.splitViewEnabled
          ? (isThai ? "เปิดใช้งานอยู่" : "Enabled")
          : (isThai ? "ปิดอยู่" : "Off")
      ),
      CPInformationItem(
        title: isThai ? "บล็อกโฆษณา" : "Ad Blocker",
        detail: payload.adBlockerEnabled
          ? (isThai ? "เปิดใช้งาน" : "Enabled")
          : (isThai ? "ปิดอยู่" : "Off")
      ),
      CPInformationItem(
        title: isThai ? "หมายเหตุ" : "Note",
        detail: isThai
          ? "แตะทางลัดหรือบุ๊กมาร์กเพื่อเปิดหน้าเว็บบน iPhone"
          : "Tap any Speed Dial or Bookmark item to open it in PaiVate on iPhone"
      ),
    ]
  }

  private func buildStatusTemplate(payload: CarPlaySyncPayload) -> CPInformationTemplate {
    let isThai = payload.language != "en"
    let toggleAction = CPTextButton(
      title: isThai ? "สลับโหมด 2 จอ" : "Toggle Split Screen",
      textStyle: .confirm
    ) { [weak self] _ in
      self?.openDeepLink(actionPath: "action", queryItems: [URLQueryItem(name: "name", value: "toggle_split")])
    }

    let template = CPInformationTemplate(
      title: "PaiVate",
      layout: .leading,
      items: buildStatusItems(payload: payload),
      actions: [toggleAction]
    )
    template.tabTitle = isThai ? "สถานะ" : "Status"
    template.tabImage = UIImage(systemName: "car.fill")
    return template
  }

  private func openDeepLink(actionPath: String, queryItems: [URLQueryItem]) {
    var components = URLComponents()
    components.scheme = "paivate"
    components.host = actionPath
    components.queryItems = queryItems
    guard let deepLink = components.url else { return }

    // Route through the primary phone scene when connected, or open via UIApplication.
    if let phoneScene = UIApplication.shared.connectedScenes
      .compactMap({ $0 as? UIWindowScene })
      .first {
      phoneScene.open(deepLink, options: nil, completionHandler: nil)
    } else {
      UIApplication.shared.open(deepLink, options: [:], completionHandler: nil)
    }
  }
}
