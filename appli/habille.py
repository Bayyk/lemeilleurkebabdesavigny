# Icônes, écran de lancement et réglages des deux projets
from PIL import Image, ImageDraw, ImageFont
import glob, re, plistlib, os
D='/home/claude/lemeilleurkebabdesavigny/'; ic=Image.open(D+'icone-512.png').convert('RGB'); ma=Image.open(D+'icone-masque-512.png').convert('RGB')
ic.resize((1024,1024),Image.LANCZOS).save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')
R='android/app/src/main/res/'
for f in glob.glob(R+'mipmap-*/ic_launcher*.png'):
    n=Image.open(f).size[0]
    if 'foreground' in f: ma.resize((n,n),Image.LANCZOS).save(f)
    elif 'round' in f:
        q=ma.resize((n*4,n*4),Image.LANCZOS).convert('RGBA'); a=Image.new('L',(n*4,n*4),0); ImageDraw.Draw(a).ellipse((0,0,n*4-1,n*4-1),fill=255); q.putalpha(a); q.resize((n,n),Image.LANCZOS).save(f)
    else:
        q=ic.resize((n*4,n*4),Image.LANCZOS).convert('RGBA'); a=Image.new('L',(n*4,n*4),0); ImageDraw.Draw(a).rounded_rectangle((0,0,n*4-1,n*4-1),n*.8,fill=255); q.putalpha(a); q.resize((n,n),Image.LANCZOS).save(f)
def lance(w,h):
    o=Image.new('RGB',(w,h),(21,22,58)); k=int(min(w,h)*.2 if w!=h else w*.1); q=ic.resize((k,k),Image.LANCZOS); a=Image.new('L',(k*2,k*2),0); ImageDraw.Draw(a).rounded_rectangle((0,0,k*2-1,k*2-1),k*.45,fill=255); o.paste(q,((w-k)//2,(h-k)//2),a.resize((k,k),Image.LANCZOS)); return o
for f in glob.glob(R+'drawable*/splash.png')+glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'): lance(*Image.open(f).size).save(f,optimize=True)
open(R+'values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FF8A3C</color>\n</resources>\n')
f='ios/App/App/Info.plist'; p=plistlib.load(open(f,'rb')); p.update(CFBundleDevelopmentRegion='fr',CFBundleLocalizations=['fr'],ITSAppUsesNonExemptEncryption=False,UIStatusBarHidden=True,UIViewControllerBasedStatusBarAppearance=False,UIRequiredDeviceCapabilities=['arm64'],LSApplicationCategoryType='public.app-category.games'); plistlib.dump(p,open(f,'wb'),sort_keys=False)
T='NSPrivacyCollectedDataType'; d=lambda n,l:{T:T+n,T+'Linked':l,T+'Tracking':False,T+'Purposes':[T+'PurposeAppFunctionality']}
plistlib.dump({'NSPrivacyTracking':False,'NSPrivacyTrackingDomains':[],'NSPrivacyAccessedAPITypes':[],'NSPrivacyCollectedDataTypes':[d('UserID',True),d('GameplayContent',True),d('OtherUserContent',True),d('CustomerSupport',True),d('OtherDiagnosticData',True)]},open('ios/App/App/PrivacyInfo.xcprivacy','wb'),sort_keys=False)
f='ios/App/App.xcodeproj/project.pbxproj'; s=open(f).read()
if 'PrivacyInfo' not in s:
    A,B='93A0000000000000000000A1','93A0000000000000000000A2'
    s=s.replace('/* Begin PBXBuildFile section */\n',f'/* Begin PBXBuildFile section */\n\t\t{A} /* PrivacyInfo.xcprivacy in Resources */ = {{isa = PBXBuildFile; fileRef = {B} /* PrivacyInfo.xcprivacy */; }};\n',1)
    s=s.replace('/* Begin PBXFileReference section */\n',f'/* Begin PBXFileReference section */\n\t\t{B} /* PrivacyInfo.xcprivacy */ = {{isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; }};\n',1)
    a='\t\t\t\t504EC30E1FED79650016851F /* Assets.xcassets */,\n'; assert s.count(a)==1; s=s.replace(a,a+f'\t\t\t\t{B} /* PrivacyInfo.xcprivacy */,\n')
    a='\t\t\t\t504EC30F1FED79650016851F /* Assets.xcassets in Resources */,\n'; assert s.count(a)==1; s=s.replace(a,a+f'\t\t\t\t{A} /* PrivacyInfo.xcprivacy in Resources */,\n'); open(f,'w').write(s)
open('android/app/src/main/java/fr/brochigny/meilleurkebab/MainActivity.java','w').write('''package fr.brochigny.meilleurkebab;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Plein écran : les barres du téléphone reviennent d'un glissement du doigt
    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
''')
f='android/app/src/main/AndroidManifest.xml'; s=open(f).read()
if 'VIBRATE' not in s: s=s.replace('<uses-permission android:name="android.permission.INTERNET" />','<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.VIBRATE" />\n    <uses-feature android:glEsVersion="0x00030000" android:required="true" />'); open(f,'w').write(s)
print('ok')
