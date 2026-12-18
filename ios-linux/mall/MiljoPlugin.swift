import Foundation
import Capacitor

// Miljöljudet med Sonniss-licens ligger i appskalet (res/miljo → <app>/miljo/), inte i webbpaketet: capgo byter hela
// webbpaketet vid en självuppdatering, och licensen förbjuder att filerna läggs ut på webben. Därför läser spelet dem
// härifrån (js/sound.js appFil: window.Capacitor.Plugins.Miljo.sokvag() → convertFileSrc). Lanternfolk 1.2.
@objc(MiljoPlugin)
public class MiljoPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MiljoPlugin"
    public let jsName = "Miljo"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sokvag", returnType: CAPPluginReturnPromise),
    ]

    @objc func sokvag(_ call: CAPPluginCall) {
        guard let url = Bundle.main.resourceURL?.appendingPathComponent("miljo", isDirectory: true),
              FileManager.default.fileExists(atPath: url.path) else {
            call.resolve([:])
            return
        }
        call.resolve(["sokvag": url.path + "/"])
    }
}
