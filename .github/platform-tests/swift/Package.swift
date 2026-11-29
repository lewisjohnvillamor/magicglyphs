// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "Glyphs",
    platforms: [.iOS(.v15), .macOS(.v12)],
    products: [.library(name: "Glyphs", targets: ["Glyphs"])],
    dependencies: [.package(url: "https://github.com/airbnb/lottie-ios", from: "4.4.0")],
    targets: [
        .target(name: "Glyphs", dependencies: [.product(name: "Lottie", package: "lottie-ios")]),
        .testTarget(name: "GlyphsTests", dependencies: ["Glyphs"]),
    ]
)
