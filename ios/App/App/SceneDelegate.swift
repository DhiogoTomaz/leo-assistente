import UIKit
import Capacitor

// SwiftUI owns the window, and a scene delegate that implements scene(_:openURLContexts:) would take URL
// delivery away from App.swift's .onOpenURL, so this one does not implement it.
// It handles the home-screen quick actions (Info.plist, UIApplicationShortcutItems): each one becomes a
// leo://<rota> link handed to Capacitor, which the JavaScript receives as the App plugin's appUrlOpen
// event (js/app-nativo.js). Capacitor holds the link until the web view is ready, so a cold launch works too.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    // Cold launch from a quick action.
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        if let item = connectionOptions.shortcutItem {
            Self.open(item)
        }
    }

    // Quick action while the app is already running.
    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        completionHandler(Self.open(shortcutItem))
    }

    // "leo.novo" -> leo://novo
    @discardableResult
    static func open(_ item: UIApplicationShortcutItem) -> Bool {
        guard let route = item.type.split(separator: ".").last, let url = URL(string: "leo://\(route)") else { return false }
        SceneDelegateProxy.shared.handle(openURL: url)
        return true
    }
}
