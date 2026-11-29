import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mg_test/bell_glyph.dart';
import 'package:mg_test/heart_glyph.dart';
import 'package:mg_test/truck_glyph.dart';

void main() {
  testWidgets('glyphs build, play on tap and render', (tester) async {
    await tester.pumpWidget(const MaterialApp(
      home: Scaffold(
        body: Center(
          child: RepaintBoundary(
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              BellGlyph(size: 96),
              HeartGlyph(size: 96),
              TruckGlyph(size: 96),
            ]),
          ),
        ),
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.byType(BellGlyph), findsOneWidget);
    await expectLater(find.byType(RepaintBoundary).first, matchesGoldenFile('goldens/at-rest.png'));
    await tester.tap(find.byType(BellGlyph));
    await tester.pump(const Duration(milliseconds: 150));
    await expectLater(find.byType(RepaintBoundary).first, matchesGoldenFile('goldens/playing.png'));
    await tester.pumpAndSettle();
  });
}
