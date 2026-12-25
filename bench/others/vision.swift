// Apple's built-in text reader (Vision) on the bench photos, in three orientations; of two overlapping lines the surer one is kept.
// swiftc -O vision.swift -o out/vision && out/vision photos/*.jpg > out/vision.json, then node others/lines.mjs vision out/vision.json
import Vision
import AppKit
struct L { var t:String; var c:Float; var x:Double,y:Double,w:Double,h:Double }
var all:[String:Any]=[:]
for f in CommandLine.arguments.dropFirst() {
  let t0=Date(); guard let i=NSImage(contentsOfFile:f), let g=i.cgImage(forProposedRect:nil,context:nil,hints:nil) else {continue}
  let W=Double(g.width),H=Double(g.height); var ls:[L]=[]
  for (o,k) in [(CGImagePropertyOrientation.up,0),(.right,1),(.left,3)] {
    let r=VNRecognizeTextRequest(); r.recognitionLevel = .accurate; r.usesLanguageCorrection=true; r.automaticallyDetectsLanguage=true; r.minimumTextHeight=0
    try? VNImageRequestHandler(cgImage:g,orientation:o).perform([r])
    for x in r.results ?? [] { guard let c=x.topCandidates(1).first else {continue}; let b=x.boundingBox
      let cx=Double(b.midX),cy=1-Double(b.midY); var px=cx,py=cy; let bw=Double(b.width),bh=Double(b.height); var w=bw*W,h=bh*H
      if k==1 { px=cy; py=1-cx; w=bh*W; h=bw*H } else if k==3 { px=1-cy; py=cx; w=bh*W; h=bw*H }
      ls.append(L(t:c.string,c:c.confidence*Float(min(20,c.string.count)),x:px*W-w/2,y:py*H-h/2,w:w,h:h)) } }
  ls.sort{$0.c>$1.c}; var keep:[L]=[]
  for l in ls { if !keep.contains(where:{ let ix=max(0,min(l.x+l.w,$0.x+$0.w)-max(l.x,$0.x)),iy=max(0,min(l.y+l.h,$0.y+$0.h)-max(l.y,$0.y)); return ix*iy>0.5*min(l.w*l.h,$0.w*$0.h)}) {keep.append(l)} }
  all[(f as NSString).lastPathComponent]=["ms":Date().timeIntervalSince(t0)*1000,"lines":keep.map{["t":$0.t,"b":[$0.x,$0.y,$0.w,$0.h]] as [String:Any]}]
}
print(String(data:try! JSONSerialization.data(withJSONObject:all),encoding:.utf8)!)
