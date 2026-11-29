# Reproduce the existing SimOurHome house/heart mark as opaque launcher icons.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$target=Join-Path (Split-Path -Parent $PSScriptRoot) 'public\icons'
New-Item -ItemType Directory -Force $target | Out-Null
foreach($spec in @(@{name='home-180.png';size=180;scale=0.90},@{name='home-192.png';size=192;scale=0.90},@{name='home-512.png';size=512;scale=0.90},@{name='home-maskable-512.png';size=512;scale=0.69})){
 $size=[int]$spec.size
 $bitmap=New-Object System.Drawing.Bitmap($size,$size)
 $g=[Drawing.Graphics]::FromImage($bitmap)
 $g.SmoothingMode=[Drawing.Drawing2D.SmoothingMode]::AntiAlias
 $g.Clear([Drawing.ColorTranslator]::FromHtml('#203b33'))
 $factor=[single]($size/64*$spec.scale);$offset=[single](($size-64*$factor)/2)
 $g.TranslateTransform($offset,$offset);$g.ScaleTransform($factor,$factor)
 $gold=[Drawing.ColorTranslator]::FromHtml('#e8c68b')
 $pen=New-Object Drawing.Pen($gold,2.6)
 $pen.StartCap=[Drawing.Drawing2D.LineCap]::Round;$pen.EndCap=[Drawing.Drawing2D.LineCap]::Round;$pen.LineJoin=[Drawing.Drawing2D.LineJoin]::Round
 $roof=New-Object Drawing.Drawing2D.GraphicsPath
 $roof.AddLine(9,29,32,10);$roof.AddLine(32,10,55,29);$g.DrawPath($pen,$roof)
 $walls=New-Object Drawing.Drawing2D.GraphicsPath
 $walls.AddLine(16,25,16,54);$walls.AddLine(16,54,48,54);$walls.AddLine(48,54,48,25);$g.DrawPath($pen,$walls)
 $door=New-Object Drawing.Drawing2D.GraphicsPath
 $door.AddLine(26,54,26,38);$door.AddLine(26,38,38,38);$door.AddLine(38,38,38,54);$g.DrawPath($pen,$door)
 $heart=New-Object Drawing.Drawing2D.GraphicsPath
 $heart.AddBezier(25,25,25,19,32,18,32,24);$heart.AddBezier(32,24,32,18,39,19,39,25);$heart.AddBezier(39,25,39,30,32,34,32,34);$heart.AddBezier(32,34,32,34,25,30,25,25);$heart.CloseFigure()
 $brush=New-Object Drawing.SolidBrush($gold);$g.FillPath($brush,$heart)
 $bitmap.Save((Join-Path $target $spec.name),[Drawing.Imaging.ImageFormat]::Png)
 $brush.Dispose();$heart.Dispose();$door.Dispose();$walls.Dispose();$roof.Dispose();$pen.Dispose();$g.Dispose();$bitmap.Dispose()
}
