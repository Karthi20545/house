Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class HouseFrames {
  public static void Export(string input, string output) {
    using (var original = new Bitmap(input))
    using (var source = new Bitmap(original.Width,original.Height,PixelFormat.Format24bppRgb)) {
      using(var g=Graphics.FromImage(source)) g.DrawImageUnscaled(original,0,0);
      var rect=new Rectangle(0,0,source.Width,source.Height);
      var bits=source.LockBits(rect,ImageLockMode.ReadWrite,PixelFormat.Format24bppRgb);
      int stride=bits.Stride;
      byte[] raw=new byte[stride*rect.Height], result;
      Marshal.Copy(bits.Scan0,raw,0,raw.Length);
      result=(byte[])raw.Clone();
      for(int y=2;y<rect.Height-2;y++) for(int x=2;x<rect.Width-2;x++) {
        int i=y*stride+x*3;
        double detail=0;
        for(int c=0;c<3;c++) {
          int k=i+c;
          double near=(raw[k-3]+raw[k+3]+raw[k-stride]+raw[k+stride])*.25;
          double far=(raw[k-6]+raw[k+6]+raw[k-2*stride]+raw[k+2*stride])*.25;
          double weight=c==0?.114:c==1?.587:.299;
          detail+=weight*(1.35*(raw[k]-near)+.65*(raw[k]-far));
        }
        detail=Math.Max(-16,Math.Min(16,detail));
        for(int c=0;c<3;c++) result[i+c]=(byte)Math.Max(0,Math.Min(255,raw[i+c]+detail));
      }
      Marshal.Copy(result,0,bits.Scan0,result.Length);source.UnlockBits(bits);
      using(var large=new Bitmap(rect.Width*4,rect.Height*4))
      using(var attrs=new ImageAttributes())
      using(var enc=new EncoderParameters(1)) {
        attrs.SetWrapMode(WrapMode.TileFlipXY);
        using(var g=Graphics.FromImage(large)){
          g.InterpolationMode=InterpolationMode.HighQualityBicubic;
          g.PixelOffsetMode=PixelOffsetMode.Half;
          g.DrawImage(source,new Rectangle(0,0,large.Width,large.Height),0,0,rect.Width,rect.Height,GraphicsUnit.Pixel,attrs);
        }
        var codec=Array.Find(ImageCodecInfo.GetImageEncoders(),e=>e.MimeType=="image/jpeg");
        enc.Param[0]=new EncoderParameter(System.Drawing.Imaging.Encoder.Quality,91L);
        large.Save(output,codec,enc);
      }
    }
  }
}
"@
$assets=(Resolve-Path formwork/dist/assets).Path
$hd=Join-Path $assets hd
New-Item -ItemType Directory -Force $hd | Out-Null
Get-ChildItem $assets/build*.jpg | ForEach-Object {[HouseFrames]::Export($_.FullName,(Join-Path $hd $_.Name))}
[HouseFrames]::Export("$assets/foundation.png","$hd/foundation.jpg")
