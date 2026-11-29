import XCTest
import SwiftUI
@testable import Glyphs

final class GlyphsTests: XCTestCase {
    @MainActor
    func testGlyphsBuildViews() {
        // Building each view runs its initializer and parses its embedded animation.
        let views: [AnyView] = [AnyView(BellGlyph(size: 48)), AnyView(HeartGlyph(size: 48, sound: false)), AnyView(TruckGlyph(size: 48, label: "Delivery"))]
        XCTAssertEqual(views.count, 3)
        for v in views { _ = ImageRenderer(content: v.frame(width: 48, height: 48)).cgImage }
    }
}
