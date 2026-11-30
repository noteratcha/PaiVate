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

  private func tr(_ lang: String, th: String, en: String, zh: String) -> String {
    if lang == "en" { return en }
    if lang == "zh" { return zh }
    return th
  }

  private func buildRootTemplate() -> CPTemplate {
    let payload = loadPayload()
    let lang = payload.language

    let speedDialList = CPListTemplate(
      title: "PaiVate",
      sections: buildSpeedDialSections(payload: payload)
    )
    speedDialList.tabTitle = tr(lang, th: "ทางลัด", en: "Speed Dial", zh: "快捷方式")
    speedDialList.tabImage = UIImage(systemName: "star.fill")
    self.speedDialTemplate = speedDialList

    let bookmarksList = CPListTemplate(
      title: tr(lang, th: "บุ๊กมาร์ก", en: "Bookmarks", zh: "书签"),
      sections: buildBookmarksSections(payload: payload)
    )
    bookmarksList.tabTitle = tr(lang, th: "บุ๊กมาร์ก", en: "Bookmarks", zh: "书签")
    bookmarksList.tabImage = UIImage(systemName: "bookmark.fill")
    self.bookmarksTemplate = bookmarksList

    if isAudioEntitlement {
      let nowPlayingTab = CPNowPlayingTemplate.shared
      nowPlayingTab.tabTitle = tr(lang, th: "กำลังเล่น", en: "Now Playing", zh: "正在播放")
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
    let lang = payload.language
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
      header: tr(lang, th: "ทางลัดเว็บโปรด", en: "Speed Dial", zh: "常用快捷方式"),
      sectionIndexTitle: nil
    )

    let splitItem = CPListItem(
      text: tr(lang, th: "สลับโหมดแบ่ง 2 จอ (Split Screen)", en: "Toggle Split Screen", zh: "切换分屏模式"),
      detailText: payload.splitViewEnabled
        ? tr(lang, th: "สถานะ: เปิดอยู่ · แตะเพื่อปิด", en: "Active · tap to disable", zh: "已开启 · 点击关闭")
        : tr(lang, th: "สถานะ: ปิดอยู่ · แตะเพื่อเปิดบน iPhone", en: "Off · tap to enable on iPhone", zh: "已关闭 · 点击在 iPhone 上开启"),
      image: UIImage(systemName: "rectangle.split.2x1")
    )
    splitItem.handler = { [weak self] _, completion in
      self?.openDeepLink(actionPath: "action", queryItems: [URLQueryItem(name: "name", value: "toggle_split")])
      completion()
    }

    var quickItems: [CPListItem] = [splitItem]

    if isAudioEntitlement {
      let nowPlayingItem = CPListItem(
        text: tr(lang, th: "กำลังเล่น / Now Playing", en: "Now Playing", zh: "正在播放"),
        detailText: tr(
          lang,
          th: "ควบคุมเสียงสื่อที่เปิดใน PaiVate บน iPhone",
          en: "Control web media currently playing in PaiVate",
          zh: "控制 iPhone 上 PaiVate 正在播放的网页音频"
        ),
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
      header: tr(lang, th: "คำสั่งด่วน", en: "Quick Actions", zh: "快捷操作"),
      sectionIndexTitle: nil
    )

    return [speedDialSection, quickSection]
  }

  private func buildBookmarksSections(payload: CarPlaySyncPayload) -> [CPListSection] {
    let lang = payload.language

    if payload.bookmarks.isEmpty {
      let emptyItem = CPListItem(
        text: tr(lang, th: "ยังไม่มีบุ๊กมาร์ก", en: "No bookmarks yet", zh: "暂无书签"),
        detailText: tr(
          lang,
          th: "เพิ่มบุ๊กมาร์กใน PaiVate บน iPhone แล้วรายการจะซิงก์มาที่นี่อัตโนมัติ",
          en: "Add bookmarks in PaiVate on iPhone to sync them here automatically",
          zh: "在 iPhone 的 PaiVate 中添加书签后将自动同步至此"
        ),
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
        header: tr(lang, th: "บุ๊กมาร์กที่บันทึกไว้", en: "Saved Bookmarks", zh: "已保存书签"),
        sectionIndexTitle: nil
      )
    ]
  }

  private func buildStatusItems(payload: CarPlaySyncPayload) -> [CPInformationItem] {
    let lang = payload.language
    return [
      CPInformationItem(
        title: tr(lang, th: "แบ่ง 2 จอ (Split Screen)", en: "Split Screen", zh: "分屏模式"),
        detail: payload.splitViewEnabled
          ? tr(lang, th: "เปิดใช้งานอยู่", en: "Enabled", zh: "已开启")
          : tr(lang, th: "ปิดอยู่", en: "Off", zh: "已关闭")
      ),
      CPInformationItem(
        title: tr(lang, th: "บล็อกโฆษณา", en: "Ad Blocker", zh: "广告拦截"),
        detail: payload.adBlockerEnabled
          ? tr(lang, th: "เปิดใช้งาน", en: "Enabled", zh: "已开启")
          : tr(lang, th: "ปิดอยู่", en: "Off", zh: "已关闭")
      ),
      CPInformationItem(
        title: tr(lang, th: "หมายเหตุ", en: "Note", zh: "提示"),
        detail: tr(
          lang,
          th: "แตะทางลัดหรือบุ๊กมาร์กเพื่อเปิดหน้าเว็บบน iPhone",
          en: "Tap any Speed Dial or Bookmark item to open it in PaiVate on iPhone",
          zh: "点击任意快捷方式或书签即可在 iPhone 上打开"
        )
      ),
    ]
  }

  private func buildStatusTemplate(payload: CarPlaySyncPayload) -> CPInformationTemplate {
    let lang = payload.language
    let toggleAction = CPTextButton(
      title: tr(lang, th: "สลับโหมด 2 จอ", en: "Toggle Split Screen", zh: "切换分屏模式"),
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
    template.tabTitle = tr(lang, th: "สถานะ", en: "Status", zh: "状态")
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
