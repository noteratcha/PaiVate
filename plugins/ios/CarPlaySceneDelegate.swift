import AVFoundation
import CarPlay
import Foundation
import MediaPlayer

@objc(CarPlaySceneDelegate)
final class CarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {
  private var interfaceController: CPInterfaceController?

  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didConnect interfaceController: CPInterfaceController
  ) {
    self.interfaceController = interfaceController
    configureAudioSession()

    let rootTemplate = buildRootTemplate(interfaceController: interfaceController)
    interfaceController.setRootTemplate(rootTemplate, animated: true, completion: nil)
  }

  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didDisconnectInterfaceController interfaceController: CPInterfaceController
  ) {
    self.interfaceController = nil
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

  private func buildRootTemplate(interfaceController: CPInterfaceController) -> CPTemplate {
    let nowPlayingItem = CPListItem(
      text: "กำลังเล่น / Now Playing",
      detailText: "ควบคุมเสียงจากหน้าเว็บที่เปิดใน PaiVate"
    )
    nowPlayingItem.handler = { [weak interfaceController] _, completion in
      interfaceController?.pushTemplate(CPNowPlayingTemplate.shared, animated: true, completion: nil)
      completion()
    }

    let tipItem = CPListItem(
      text: "วิธีใช้งานเสียงบน CarPlay",
      detailText: "เปิดสื่อ/พอดแคสต์ใน PaiVate บน iPhone แล้วควบคุมจากหน้าจอรถได้ทันที"
    )
    tipItem.handler = { [weak interfaceController] _, completion in
      interfaceController?.pushTemplate(CPNowPlayingTemplate.shared, animated: true, completion: nil)
      completion()
    }

    let mainSection = CPListSection(
      items: [nowPlayingItem, tipItem],
      header: "PaiVate Audio",
      sectionIndexTitle: nil
    )

    let audioListTemplate = CPListTemplate(title: "PaiVate", sections: [mainSection])
    audioListTemplate.tabTitle = "PaiVate"
    audioListTemplate.tabImage = UIImage(systemName: "headphones")

    let nowPlayingTab = CPNowPlayingTemplate.shared
    nowPlayingTab.tabTitle = "กำลังเล่น"
    nowPlayingTab.tabImage = UIImage(systemName: "play.circle")

    return CPTabBarTemplate(templates: [audioListTemplate, nowPlayingTab])
  }
}
