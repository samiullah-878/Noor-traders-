# cpx — 📋 Clipboard list (global cpL) mein number jorne / copy karne ke Java tukde (v111, 6 Dec 2026).
#   cnsave.py (naya unsaved number khud list mein) · wasite.py (💬 tile ka '📋 Copy') · chatnum.py (khuli chat ka number) teeno yehi lete hain.
#   cpL ki shakal clip.py wali: har line 'p|<base64>' / 'n|<base64>'. Regex / array mein { } nahi (scriptText magic text hai).
CPX = '\n'.join([
 'String cpLoc(String d) {',
 '  if (d == null) return "";',
 '  if (d.startsWith("92") && d.length() == 12) return "0" + d.substring(2);',
 '  return "+" + d;',
 '}',
 'void cpAdd(String t) {',
 '  try {',
 '    if (t == null || t.trim().length() == 0) return;',
 '    String L = magicText.evaluateString("{" + "v=cpL}"); if (L == null) L = "";',
 '    L = L.trim();',
 '    String b = android.util.Base64.encodeToString(t.trim().getBytes("UTF-8"), 2);',
 '    String X = "\\n" + L + "\\n";',
 '    if (X.indexOf("|" + b + "\\n") >= 0) return;',
 '    variableSetter.setString("cpL", "n|" + b + (L.length() > 0 ? "\\n" + L : ""), 2);',
 '  } catch (Throwable e) { }',
 '}',
 'void cpCopy(String t) {',
 '  try {',
 '    android.content.ClipboardManager cm = (android.content.ClipboardManager) appContext.getSystemService("clipboard");',
 '    cm.setPrimaryClip(android.content.ClipData.newPlainText("nt", t));',
 '  } catch (Throwable e) { }',
 '}'])
