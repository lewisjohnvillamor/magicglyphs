using System;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Media;
using Avalonia.Themes.Fluent;
using Avalonia.Threading;
using MagicGlyphs;

class App : Application { public override void Initialize() => Styles.Add(new FluentTheme()); }

static class Program
{
    static int Main()
    {
        AppBuilder.Configure<App>().UseSkia().UseHeadless(new AvaloniaHeadlessPlatformOptions { UseHeadlessDrawing = false }).SetupWithoutStarting();
        var row = new StackPanel { Orientation = Avalonia.Layout.Orientation.Horizontal, Background = Brushes.White };
        var bell = new BellGlyph(size: 96, color: "#1d1d1f");
        row.Children.Add(bell);
        row.Children.Add(new HeartGlyph(size: 96, color: "#e0245e"));
        row.Children.Add(new TruckGlyph(size: 96, color: "#1d1d1f"));
        var window = new Window { Width = 300, Height = 100, Content = row };
        window.Show();
        Dispatcher.UIThread.RunJobs();
        window.CaptureRenderedFrame()!.Save("at-rest.png");
        bell.Play();
        for (int i = 0; i < 5; i++) { AvaloniaHeadlessPlatform.ForceRenderTimerTick(); Dispatcher.UIThread.RunJobs(); System.Threading.Thread.Sleep(30); }
        window.CaptureRenderedFrame()!.Save("playing.png");
        Console.WriteLine("rendered");
        return 0;
    }
}
