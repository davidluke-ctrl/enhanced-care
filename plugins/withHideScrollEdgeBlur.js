// iOS 26 adds a "scroll edge effect" that blurs scroll view content near the
// top and bottom edges. In this app it blurs whole screens, so we switch it
// off for every scroll view by adding a little native code to AppDelegate.
const { withAppDelegate } = require('expo/config-plugins');

const MARK = '// chase-surgical: hide iOS 26 scroll edge blur';

const SWIFT_EXTENSION = `
${MARK}
extension UIScrollView {
  static let csHideEdgeEffects: Void = {
    let cls: AnyClass = UIScrollView.self
    let origSel = #selector(UIView.didMoveToWindow)
    let swzSel = #selector(UIScrollView.cs_didMoveToWindow)
    guard let orig = class_getInstanceMethod(cls, origSel),
          let swz = class_getInstanceMethod(cls, swzSel) else { return }
    if class_addMethod(cls, origSel, method_getImplementation(swz), method_getTypeEncoding(swz)) {
      class_replaceMethod(cls, swzSel, method_getImplementation(orig), method_getTypeEncoding(orig))
    } else {
      method_exchangeImplementations(orig, swz)
    }
  }()

  @objc func cs_didMoveToWindow() {
    cs_didMoveToWindow()
    if #available(iOS 26.0, *) {
      topEdgeEffect.isHidden = true
      bottomEdgeEffect.isHidden = true
      leftEdgeEffect.isHidden = true
      rightEdgeEffect.isHidden = true
    }
  }
}
`;

function addCode(src) {
  if (src.includes(MARK)) return src;
  const anchor = /didFinishLaunchingWithOptions launchOptions:[^{]*\{/;
  if (!anchor.test(src)) {
    throw new Error('withHideScrollEdgeBlur: could not find didFinishLaunching in AppDelegate.swift');
  }
  src = src.replace(anchor, (m) => `${m}\n    _ = UIScrollView.csHideEdgeEffects`);
  if (!/^import UIKit$/m.test(src)) src = 'import UIKit\n' + src;
  return src + SWIFT_EXTENSION;
}

module.exports = function withHideScrollEdgeBlur(config) {
  return withAppDelegate(config, (cfg) => {
    if (cfg.modResults.language !== 'swift') {
      throw new Error('withHideScrollEdgeBlur: expected a Swift AppDelegate');
    }
    cfg.modResults.contents = addCode(cfg.modResults.contents);
    return cfg;
  });
};
module.exports.addCode = addCode;
