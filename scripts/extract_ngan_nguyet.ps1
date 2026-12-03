# Extract Ngan Nguyet chibi pet sprites: border flood-fill bg removal (keeps dark eyes/lashes opaque),
# watermark island removal, 2px edge decontamination, trim + resize to 220px height, QA checker sheet.
param(
  [string]$PetDir = (Join-Path $PSScriptRoot '..\themes\assets\thanh-truc\pet'),
  [int]$Threshold = 22,
  [int]$TargetHeight = 220,
  [int]$Pad = 4
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;

public static class NganNguyet {
  static byte[] Read(Bitmap b) {
    var d = b.LockBits(new Rectangle(0,0,b.Width,b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    var px = new byte[b.Width*b.Height*4];
    for (int y=0;y<b.Height;y++) Marshal.Copy(d.Scan0 + y*d.Stride, px, y*b.Width*4, b.Width*4);
    b.UnlockBits(d); return px;
  }
  static Bitmap Write(byte[] px, int w, int h) {
    var b = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    var d = b.LockBits(new Rectangle(0,0,w,h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
    for (int y=0;y<h;y++) Marshal.Copy(px, y*w*4, d.Scan0 + y*d.Stride, w*4);
    b.UnlockBits(d); return b;
  }
  static int MaxC(byte[] p, int i) { return Math.Max(p[i], Math.Max(p[i+1], p[i+2])); }

  // Returns processed full-size bitmap (same dims as source).
  public static Bitmap Process(Bitmap src, int thr) {
    int w = src.Width, h = src.Height, n = w*h;
    byte[] p = Read(src);
    for (int i=0;i<n;i++) p[i*4+3] = 255;
    bool[] bg = new bool[n];
    var q = new Queue<int>();
    // Watermark (flat gray sparkle) touching costume: kill neutral mid-gray pixels in bottom-right zone.
    for (int y=(int)(h*0.80); y<h; y++) for (int x=(int)(w*0.84); x<w; x++) {
      int o=(y*w+x)*4, mx=MaxC(p,o), mn=Math.Min(p[o],Math.Min(p[o+1],p[o+2]));
      if (mx <= 135 && mx - mn <= 14) p[o]=p[o+1]=p[o+2]=0;
    }
    Action<int> seed = i => { if (!bg[i] && MaxC(p, i*4) <= thr) { bg[i] = true; q.Enqueue(i); } };
    for (int x=0;x<w;x++) { seed(x); seed((h-1)*w+x); }
    for (int y=0;y<h;y++) { seed(y*w); seed(y*w+w-1); }
    int[] dx = {1,-1,0,0}, dy = {0,0,1,-1};
    while (q.Count > 0) {
      int i = q.Dequeue(), x = i % w, y = i / w;
      for (int k=0;k<4;k++) { int nx=x+dx[k], ny=y+dy[k]; if (nx<0||ny<0||nx>=w||ny>=h) continue; seed(ny*w+nx); }
    }
    // Watermark: drop small opaque islands lying entirely in bottom-right corner zone (never cuts character).
    int[] comp = new int[n]; for (int i=0;i<n;i++) comp[i] = -1;
    int cid = 0;
    for (int s=0;s<n;s++) {
      if (bg[s] || comp[s] >= 0) continue;
      var list = new List<int>(); comp[s] = cid; q.Enqueue(s);
      bool inCorner = true;
      while (q.Count > 0) {
        int i = q.Dequeue(), x = i % w, y = i / w; list.Add(i);
        if (x < w*0.80 || y < h*0.80) inCorner = false;
        for (int k=0;k<4;k++) { int nx=x+dx[k], ny=y+dy[k]; if (nx<0||ny<0||nx>=w||ny>=h) continue; int j=ny*w+nx; if (!bg[j] && comp[j]<0) { comp[j]=cid; q.Enqueue(j); } }
      }
      if (inCorner && list.Count < 6000) foreach (int i in list) bg[i] = true;
      cid++;
    }
    // Distance (<=R) from background for edge feathering.
    const int R = 10;
    int[] dist = new int[n];
    for (int i=0;i<n;i++) dist[i] = bg[i] ? 0 : 99;
    for (int pass=1; pass<=R; pass++)
      for (int i=0;i<n;i++) {
        if (dist[i] != 99) continue; int x=i%w, y=i/w;
        for (int k=0;k<4;k++) { int nx=x+dx[k], ny=y+dy[k]; if (nx<0||ny<0||nx>=w||ny>=h) continue; if (dist[ny*w+nx]==pass-1) { dist[i]=pass; break; } }
      }
    for (int i=0;i<n;i++) {
      int o = i*4;
      if (bg[i]) { p[o]=p[o+1]=p[o+2]=0; p[o+3]=0; continue; }
      if (dist[i] > R) continue;
      // Over-black matte: C = a*F  ->  estimate a from brightness, unpremultiply color.
      double T = dist[i] <= 3 ? 140.0 : 100.0;
      double t = Math.Max(0.0, Math.Min(1.0, (MaxC(p,o) - 12) / (T - 12)));
      double a = t*t*(3 - 2*t);
      if (a < 1.0) {
        for (int c=0;c<3;c++) p[o+c] = (byte)Math.Min(255.0, p[o+c] / Math.Max(a, 0.05));
        p[o+3] = (byte)Math.Round(a*255);
      }
    }
    return Write(p, w, h);
  }

  public static Rectangle Bounds(Bitmap b, int pad) {
    byte[] p = Read(b); int w=b.Width, h=b.Height, x0=w, y0=h, x1=-1, y1=-1;
    for (int y=0;y<h;y++) for (int x=0;x<w;x++) if (p[(y*w+x)*4+3] > 0) { if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
    x0=Math.Max(0,x0-pad); y0=Math.Max(0,y0-pad); x1=Math.Min(w-1,x1+pad); y1=Math.Min(h-1,y1+pad);
    return new Rectangle(x0, y0, x1-x0+1, y1-y0+1);
  }

  public static Bitmap CropResize(Bitmap b, Rectangle r, int th) {
    int tw = (int)Math.Round(r.Width * (double)th / r.Height);
    var o = new Bitmap(tw, th, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(o)) {
      g.CompositingMode = CompositingMode.SourceCopy;
      g.InterpolationMode = InterpolationMode.HighQualityBicubic;
      g.PixelOffsetMode = PixelOffsetMode.HighQuality;
      g.SmoothingMode = SmoothingMode.HighQuality;
      using (var ia = new ImageAttributes()) { ia.SetWrapMode(WrapMode.TileFlipXY);
        g.DrawImage(b, new Rectangle(0,0,tw,th), r.X, r.Y, r.Width, r.Height, GraphicsUnit.Pixel, ia); }
    }
    return o;
  }

  public static Bitmap QaSheet(Bitmap[] imgs) {
    int gap = 16, w = gap, h = 0;
    foreach (var im in imgs) { w += im.Width + gap; h = Math.Max(h, im.Height); }
    h += gap*2;
    var o = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(o)) {
      using (var a = new SolidBrush(Color.FromArgb(255,238,238,238))) using (var c = new SolidBrush(Color.FromArgb(255,190,190,190)))
        for (int y=0;y<h;y+=10) for (int x=0;x<w;x+=10) g.FillRectangle(((x/10+y/10)%2==0)?a:c, x, y, 10, 10);
      int cx = gap; foreach (var im in imgs) { g.DrawImage(im, cx, gap, im.Width, im.Height); cx += im.Width + gap; }
    }
    return o;
  }
}
'@

# Pupil probe points in master-image coordinates (left eye, right eye) for acceptance check.
$poses = [ordered]@{
  stand = @(@(432,388), @(568,388))
  sit   = @(@(432,388), @(568,388))
  lie   = @(@(430,405), @(577,402))
}
$outs = @()
foreach ($pose in $poses.Keys) {
  $in = Join-Path $PetDir "ngan-nguyet-$pose-master.png"
  if (-not (Test-Path $in)) { throw "Missing master: $in" }
  $src = New-Object System.Drawing.Bitmap $in
  $full = [NganNguyet]::Process($src, $Threshold)
  $r = [NganNguyet]::Bounds($full, $Pad)
  $out = [NganNguyet]::CropResize($full, $r, $TargetHeight)
  $dst = Join-Path $PetDir "ngan-nguyet-$pose.png"
  $out.Save($dst, [System.Drawing.Imaging.ImageFormat]::Png)
  $s = $TargetHeight / $r.Height
  $eyes = ($poses[$pose] | ForEach-Object { $out.GetPixel([int](($_[0]-$r.X)*$s), [int](($_[1]-$r.Y)*$s)).A }) -join ','
  $corners = @($out.GetPixel(0,0).A, $out.GetPixel($out.Width-1,0).A, $out.GetPixel(0,$out.Height-1).A, $out.GetPixel($out.Width-1,$out.Height-1).A) -join ','
  Write-Output ("[{0}] {1}x{2} crop={3} cornersA={4} eyesA={5}" -f $pose, $out.Width, $out.Height, $r, $corners, $eyes)
  $outs += $out; $src.Dispose(); $full.Dispose()
}
$qa = [NganNguyet]::QaSheet($outs)
$qaPath = Join-Path $PetDir 'ngan-nguyet-qa-checker.png'
$qa.Save($qaPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "[qa] $qaPath"
