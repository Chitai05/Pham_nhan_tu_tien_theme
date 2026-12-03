# Extract Ngan Nguyet chibi pet videos into seamless Ping-Pong transparent VP9 alpha WebM loops:
# 1) Extract ~3.2s at 24fps to temp PNGs via ffmpeg (frame_0001..frame_000N)
# 2) Border-seeded BFS flood-fill bg removal + soft edge feathering (keeps dark eyes/lashes opaque)
# 3) Uniform per-clip Union Bounding Box crop + even-dimension resize (yuva420p)
# 4) Mirror cropped frames N-1..2 in reverse as frame_(N+1)..frame_(2N-2) for seamless Ping-Pong loop
# 5) Encode 24fps libvpx-vp9 alpha WebM & clean up temp frames
param(
  [string]$PetDir = (Join-Path $PSScriptRoot '..\themes\assets\thanh-truc\pet'),
  [int]$Fps = 24,
  [double]$Duration = 3.2,
  [int]$Threshold = 26,
  [int]$TargetHeight = 260,
  [int]$Pad = 6,
  [int]$Crf = 30,
  [string[]]$Poses = @('stand', 'sit', 'lie', 'sleep', 'cheer', 'think', 'juggle'),
  [string[]]$ForwardOnlyPoses = @('juggle'),
  [string]$FfmpegPath = '',
  [string]$FfprobePath = ''
)

$ErrorActionPreference = 'Stop'

function Resolve-Ffmpeg {
  param([string]$Hint)
  if ($Hint) {
    if (-not (Test-Path $Hint)) { throw "FfmpegPath not found: $Hint" }
    return $Hint
  }
  $cmd = Get-Command ffmpeg -ErrorAction SilentlyContinue
  if ($cmd) {
    $enc = & $cmd.Source -hide_banner -encoders 2>&1 | Out-String
    if ($enc -match 'libvpx-vp9') { return $cmd.Source }
  }
  $candidates = @(
    'C:\Program Files (x86)\Labcenter Electronics\Proteus 8 Professional\BIN\ffmpeg.exe'
  )
  foreach ($c in $candidates) {
    if (Test-Path $c) { return $c }
  }
  throw 'No libvpx-vp9 capable ffmpeg.exe found on PATH or known locations.'
}

function Resolve-Ffprobe {
  param([string]$Hint)
  if ($Hint) { return $Hint }
  $cmd = Get-Command ffprobe -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  $capcut = 'C:\Users\ACER\AppData\Local\CapCut\Apps\9.7.0.4153\ffprobe.exe'
  if (Test-Path $capcut) { return $capcut }
  return ''
}

function Invoke-Native {
  param([string]$Exe, [string[]]$ArgList)
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    $out = & $Exe @ArgList 2>&1
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prev
  }
  if ($code -ne 0) {
    throw "Command failed ($code): $Exe $($ArgList -join ' ')`n$($out -join "`n")"
  }
  return $out
}

$FfmpegPath = Resolve-Ffmpeg -Hint $FfmpegPath
$FfprobePath = Resolve-Ffprobe -Hint $FfprobePath
Write-Host "[tool] ffmpeg=$FfmpegPath"
if ($FfprobePath) { Write-Host "[tool] ffprobe=$FfprobePath" }

Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class NganNguyetWebm {
  static byte[] Read(Bitmap b) {
    var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    var px = new byte[b.Width * b.Height * 4];
    for (int y = 0; y < b.Height; y++) {
      Marshal.Copy(d.Scan0 + y * d.Stride, px, y * b.Width * 4, b.Width * 4);
    }
    b.UnlockBits(d);
    return px;
  }

  static Bitmap Write(byte[] px, int w, int h) {
    var b = new Bitmap(w, h, PixelFormat.Format32bppArgb);
    var d = b.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
    for (int y = 0; y < h; y++) {
      Marshal.Copy(px, y * w * 4, d.Scan0 + y * d.Stride, w * 4);
    }
    b.UnlockBits(d);
    return b;
  }

  static int MaxC(byte[] p, int o) {
    return Math.Max(p[o], Math.Max(p[o + 1], p[o + 2]));
  }

  public static Bitmap ProcessFrame(Bitmap src, int thr, out Rectangle bbox) {
    int w = src.Width, h = src.Height, n = w * h;
    byte[] p = Read(src);
    for (int i = 0; i < n; i++) p[i * 4 + 3] = 255;

    // 1) Border-seeded BFS flood-fill strictly from all 4 outer edges.
    bool[] bg = new bool[n];
    var q = new Queue<int>();
    Action<int> seed = i => {
      if (!bg[i] && MaxC(p, i * 4) <= thr) {
        bg[i] = true;
        q.Enqueue(i);
      }
    };
    for (int x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }

    int[] dx = { 1, -1, 0, 0 };
    int[] dy = { 0, 0, 1, -1 };
    while (q.Count > 0) {
      int i = q.Dequeue(), x = i % w, y = i / w;
      for (int k = 0; k < 4; k++) {
        int nx = x + dx[k], ny = y + dy[k];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        seed(ny * w + nx);
      }
    }

    // 2) Drop small disconnected corner watermark islands in bottom-right corner.
    int[] comp = new int[n];
    for (int i = 0; i < n; i++) comp[i] = -1;
    int cid = 0;
    for (int s = 0; s < n; s++) {
      if (bg[s] || comp[s] >= 0) continue;
      var list = new List<int>();
      comp[s] = cid;
      q.Enqueue(s);
      bool inCorner = true;
      while (q.Count > 0) {
        int i = q.Dequeue(), x = i % w, y = i / w;
        list.Add(i);
        if (x < w * 0.82 || y < h * 0.82) inCorner = false;
        for (int k = 0; k < 4; k++) {
          int nx = x + dx[k], ny = y + dy[k];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          int j = ny * w + nx;
          if (!bg[j] && comp[j] < 0) { comp[j] = cid; q.Enqueue(j); }
        }
      }
      if (inCorner && list.Count < 4000) {
        foreach (int i in list) bg[i] = true;
      }
      cid++;
    }

    // 3) Single-BFS distance map up to R = 6 from background for soft edge feathering.
    const int R = 6;
    int[] dist = new int[n];
    for (int i = 0; i < n; i++) dist[i] = bg[i] ? 0 : 99;
    for (int i = 0; i < n; i++) {
      if (!bg[i]) continue;
      int x = i % w, y = i / w;
      for (int k = 0; k < 4; k++) {
        int nx = x + dx[k], ny = y + dy[k];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        int j = ny * w + nx;
        if (!bg[j] && dist[j] == 99) {
          dist[j] = 1;
          q.Enqueue(j);
        }
      }
    }
    while (q.Count > 0) {
      int i = q.Dequeue(), d = dist[i];
      if (d >= R) continue;
      int x = i % w, y = i / w;
      for (int k = 0; k < 4; k++) {
        int nx = x + dx[k], ny = y + dy[k];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        int j = ny * w + nx;
        if (dist[j] == 99) {
          dist[j] = d + 1;
          q.Enqueue(j);
        }
      }
    }

    // 4) Apply transparency + soft edge feather + black-matte color decontamination + tight bbox.
    int x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (int i = 0; i < n; i++) {
      int o = i * 4;
      if (bg[i]) {
        p[o] = p[o + 1] = p[o + 2] = 0;
        p[o + 3] = 0;
        continue;
      }
      if (dist[i] <= R) {
        double T = dist[i] <= 2 ? 120.0 : 85.0;
        double t = Math.Max(0.0, Math.Min(1.0, (MaxC(p, o) - 14.0) / (T - 14.0)));
        double a = t * t * (3.0 - 2.0 * t);
        if (a < 1.0) {
          double denom = Math.Max(a, 0.08);
          for (int c = 0; c < 3; c++) {
            p[o + c] = (byte)Math.Min(255.0, p[o + c] / denom);
          }
          p[o + 3] = (byte)Math.Round(a * 255.0);
        }
      }
      if (p[o + 3] > 16) {
        int x = i % w, y = i / w;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }

    bbox = (x1 >= x0 && y1 >= y0)
      ? new Rectangle(x0, y0, x1 - x0 + 1, y1 - y0 + 1)
      : Rectangle.Empty;

    return Write(p, w, h);
  }

  public static Bitmap CropResize(Bitmap src, Rectangle unionRect, int targetW, int targetH) {
    var o = new Bitmap(targetW, targetH, PixelFormat.Format32bppArgb);
    using (var g = Graphics.FromImage(o)) {
      g.CompositingMode = CompositingMode.SourceCopy;
      g.InterpolationMode = InterpolationMode.HighQualityBicubic;
      g.PixelOffsetMode = PixelOffsetMode.HighQuality;
      g.SmoothingMode = SmoothingMode.HighQuality;
      using (var ia = new ImageAttributes()) {
        ia.SetWrapMode(WrapMode.TileFlipXY);
        g.DrawImage(src, new Rectangle(0, 0, targetW, targetH),
          unionRect.X, unionRect.Y, unionRect.Width, unionRect.Height, GraphicsUnit.Pixel, ia);
      }
    }
    return o;
  }

  public static double OpaqueRatio(Bitmap b) {
    byte[] p = Read(b);
    int n = b.Width * b.Height, cnt = 0;
    for (int i = 0; i < n; i++) if (p[i * 4 + 3] > 16) cnt++;
    return (double)cnt / n;
  }
}
'@

$tempRoot = Join-Path ([IO.Path]::GetTempPath()) ("ngan_nguyet_webm_" + [Guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null

try {
  foreach ($pose in $Poses) {
    $mp4 = Join-Path $PetDir "ngan-nguyet-$pose.mp4"
    if (-not (Test-Path $mp4)) {
      $mp4Alt = Join-Path $PetDir "ngan-nguyet-$pose.mp4.mp4"
      if (Test-Path $mp4Alt) { $mp4 = $mp4Alt }
      else { throw "Missing source MP4 for pose '$pose' in $PetDir" }
    }

    $poseTmp = Join-Path $tempRoot $pose
    $rawDir = Join-Path $poseTmp 'raw'
    $cleanDir = Join-Path $poseTmp 'clean'
    $cropDir = Join-Path $poseTmp 'crop'
    New-Item -ItemType Directory -Path $rawDir, $cleanDir, $cropDir -Force | Out-Null

    $isForwardOnly = $ForwardOnlyPoses -contains $pose
    $useDuration = if ($PSBoundParameters.ContainsKey('Duration')) { $Duration } elseif ($isForwardOnly) { 0 } else { $Duration }
    $durLabel = if ($useDuration -gt 0) { "${useDuration}s" } else { 'full' }
    Write-Host "[$pose] Extracting frames from $(Split-Path -Leaf $mp4) ($durLabel @ ${Fps}fps)..."
    $extractArgs = @('-y', '-v', 'error', '-i', $mp4)
    if ($useDuration -gt 0) {
      $extractArgs += @('-t', $useDuration.ToString([Globalization.CultureInfo]::InvariantCulture))
    }
    $extractArgs += @('-vf', "fps=$Fps", '-start_number', '1', (Join-Path $rawDir 'frame_%04d.png'))
    $null = Invoke-Native -Exe $FfmpegPath -ArgList $extractArgs

    $rawFrames = Get-ChildItem -Path $rawDir -Filter 'frame_*.png' | Sort-Object Name
    if ($rawFrames.Count -eq 0) { throw "No frames extracted for pose '$pose'" }

    # Pass 1: BFS flood-fill + accumulate single Union Bounding Box across all frames
    $unionRect = [System.Drawing.Rectangle]::Empty
    $srcW = 0; $srcH = 0
    foreach ($rf in $rawFrames) {
      $srcBmp = New-Object System.Drawing.Bitmap $rf.FullName
      $srcW = $srcBmp.Width; $srcH = $srcBmp.Height
      $frameBbox = [System.Drawing.Rectangle]::Empty
      $cleanBmp = [NganNguyetWebm]::ProcessFrame($srcBmp, $Threshold, [ref]$frameBbox)
      $srcBmp.Dispose()

      if ($frameBbox -ne [System.Drawing.Rectangle]::Empty) {
        if ($unionRect -eq [System.Drawing.Rectangle]::Empty) {
          $unionRect = $frameBbox
        } else {
          $unionRect = [System.Drawing.Rectangle]::Union($unionRect, $frameBbox)
        }
      }
      $cleanBmp.Save((Join-Path $cleanDir $rf.Name), [System.Drawing.Imaging.ImageFormat]::Png)
      $cleanBmp.Dispose()
    }

    if ($unionRect -eq [System.Drawing.Rectangle]::Empty) {
      throw "Empty union bounding box for pose '$pose' (threshold=$Threshold may be too high)"
    }

    # Pad union bounding box clamped to source frame
    $ux0 = [Math]::Max(0, $unionRect.X - $Pad)
    $uy0 = [Math]::Max(0, $unionRect.Y - $Pad)
    $ux1 = [Math]::Min($srcW - 1, $unionRect.Right - 1 + $Pad)
    $uy1 = [Math]::Min($srcH - 1, $unionRect.Bottom - 1 + $Pad)
    $unionRect = New-Object System.Drawing.Rectangle $ux0, $uy0, ($ux1 - $ux0 + 1), ($uy1 - $uy0 + 1)

    # Even dimensions required for yuva420p
    $outH = $TargetHeight + ($TargetHeight % 2)
    $outW = [int][Math]::Round($unionRect.Width * [double]$outH / $unionRect.Height)
    if ($outW % 2 -ne 0) { $outW++ }
    if ($outW -lt 2) { $outW = 2 }

    # Pass 2: Uniform crop & resize across all frames
    $cleanFrames = Get-ChildItem -Path $cleanDir -Filter 'frame_*.png' | Sort-Object Name
    $midIdx = [int][Math]::Floor($cleanFrames.Count / 2)
    $midCorners = ''; $midOpaque = 0.0
    for ($idx = 0; $idx -lt $cleanFrames.Count; $idx++) {
      $cf = $cleanFrames[$idx]
      $cb = New-Object System.Drawing.Bitmap $cf.FullName
      $cropped = [NganNguyetWebm]::CropResize($cb, $unionRect, $outW, $outH)
      $cb.Dispose()
      if ($idx -eq $midIdx) {
        $midCorners = @($cropped.GetPixel(0,0).A, $cropped.GetPixel($outW-1,0).A, $cropped.GetPixel(0,$outH-1).A, $cropped.GetPixel($outW-1,$outH-1).A) -join ','
        $midOpaque = [NganNguyetWebm]::OpaqueRatio($cropped)
      }
      $cropped.Save((Join-Path $cropDir $cf.Name), [System.Drawing.Imaging.ImageFormat]::Png)
      $cropped.Dispose()
    }

    # Ping-Pong mirror: copy frame_(N-1)..frame_0002 as frame_(N+1)..frame_(2N-2) (skip for forward-only poses)
    $nFrames = $cleanFrames.Count
    $totalFrames = $nFrames
    if (-not $isForwardOnly -and $nFrames -ge 3) {
      $nextIdx = $nFrames + 1
      for ($rev = $nFrames - 1; $rev -ge 2; $rev--) {
        $srcPng = Join-Path $cropDir ('frame_{0:D4}.png' -f $rev)
        $dstPng = Join-Path $cropDir ('frame_{0:D4}.png' -f $nextIdx)
        Copy-Item -Path $srcPng -Destination $dstPng -Force
        $nextIdx++
      }
      $totalFrames = 2 * $nFrames - 2
    }

    $outWebm = Join-Path $PetDir "ngan-nguyet-$pose.webm"
    $loopMode = if ($isForwardOnly) { 'Forward-only' } else { 'Ping-Pong' }
    Write-Host "[$pose] Encoding $loopMode VP9 alpha WebM (${outW}x${outH}, $totalFrames frames @ ${Fps}fps)..."
    $null = Invoke-Native -Exe $FfmpegPath -ArgList @(
      '-y', '-v', 'error',
      '-framerate', "$Fps",
      '-start_number', '1',
      '-i', (Join-Path $cropDir 'frame_%04d.png'),
      '-c:v', 'libvpx-vp9',
      '-pix_fmt', 'yuva420p',
      '-auto-alt-ref', '0',
      '-b:v', '450k',
      '-crf', "$Crf",
      '-deadline', 'good',
      '-cpu-used', '2',
      '-metadata:s:v:0', 'alpha_mode=1',
      '-an',
      $outWebm
    )

    $sz = (Get-Item $outWebm).Length
    Write-Host ("[{0}] mode={1} frames={2} (encoded={3}) union={4} out={5}x{6} cornersA={7} opaque={8:P1} bytes={9}" -f $pose, $loopMode, $nFrames, $totalFrames, $unionRect, $outW, $outH, $midCorners, $midOpaque, $sz)
  }
} finally {
  Remove-Item -Path $tempRoot -Recurse -Force -ErrorAction SilentlyContinue
}
