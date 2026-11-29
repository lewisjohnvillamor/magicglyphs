import androidx.compose.foundation.layout.Row
import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.unit.dp
import androidx.compose.ui.use
import magicglyphs.BellGlyph
import magicglyphs.HeartGlyph
import magicglyphs.TruckGlyph
import org.jetbrains.skia.EncodedImageFormat
import java.io.File
import kotlin.test.Test
import kotlin.test.assertTrue

class RenderTest {
    @Test
    fun rendersGlyphs() {
        ImageComposeScene(width = 300, height = 100) {
            Row { BellGlyph(size = 96.dp); HeartGlyph(size = 96.dp); TruckGlyph(size = 96.dp) }
        }.use { scene ->
            var image = scene.render(0)
            for (t in 1..150) { Thread.sleep(20); image = scene.render(t * 16_000_000L) }   // compottie parses off the main thread, so give it real time
            val png = image.encodeToData(EncodedImageFormat.PNG)!!.bytes
            File("build/render.png").apply { parentFile.mkdirs() }.writeBytes(png)
            assertTrue(png.size > 1000, "render produced an image")
        }
    }
}
