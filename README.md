# JET STRIKE 〜 音速の翼 〜

ジェット戦闘機のスピード感を体感できる 3D ブラウザゲームです（Three.js 使用）。

空母からカタパルトで一気に射出 → 敵機を撃墜 → 敵空母を撃沈！
燃料が尽きる前に母艦へ戻って着艦し、給油・補給をしてまた発艦します。

## 遊び方

`index.html` をブラウザで開くだけで遊べます（ビルド・サーバー不要、オフラインで動作します）。

### 操作方法

| キー | 操作 |
| --- | --- |
| W / S（↑ / ↓） | 機首 上げ / 下げ（V キーで上下反転） |
| A / D（← / →） | ロール（傾けると旋回） |
| Q / E | ラダー |
| SHIFT | アフターバーナー（速いが燃料を多く消費） |
| X | 減速 |
| SPACE / J | 機銃 |
| F / K | ミサイル（照準内の敵を一定時間捉えるとロックオン → 誘導） |
| L | 着艦アプローチ開始（母艦から 3km 以内・高度 900m 以下） |
| SPACE / ENTER | 甲板上で発艦 |
| C | 視点切替（後方 / コックピット） |
| P / ESC | ポーズ |

スマートフォン・タブレットではタッチ操作（左側の仮想スティック＋右側のボタン）に対応しています。

## 表示言語（15 言語）

日本語・英語・スペイン語・ポルトガル語・ドイツ語・フランス語・イタリア語・韓国語・中国語（繁体字）・インドネシア語・ロシア語・ベトナム語・トルコ語・タイ語・アラビア語に対応しています。
URL の `?lang=xx` → 前回選んだ言語 → 端末やブラウザの言語 → 英語 の順に決まり、タイトル画面の 🌐 のプルダウンでいつでも切り替えられます。アラビア語は右から左（`dir="rtl"`）で表示します（計器の並びは左から右のまま）。
文章は言語ごとに `js/lang/<言語>.js` に分かれています。言語を増やすときは `js/lang/en.js` をコピーして訳し、`index.html` の読み込みと `js/i18n.js` の `LANGS` に足します。タッチ操作のボタンは、文字が長い言語ではボタンに収まるまで自動で文字を小さくします。
Android のアプリ名は `android/app/src/main/res/values-<言語>/strings.xml`（ブランド名なので全言語「JET STRIKE」）。
タイトル画面のプライバシーポリシーへのリンクも言語に合わせて切り替わります（日本語: https://techgym.jp/privacy-policy/ 、英語: https://techgym.jp/privacy-policy-en/ 。`js/lang/<言語>.js` の `url.privacy`。日本語以外は英語版）。

## ゲームの流れ

1. **発艦** — エンジンをスプールアップし、カタパルトで甲板から急加速して射出されます。
2. **戦闘** — 敵機は敵空母から次々と発艦してきます。敵空母に近づくと対空砲火（曳光弾・炸裂弾）が飛んできます。
   敵空母に近づくと「敵空母を発見！」のガイドが出て、画面下に今やるべきこと（ロックオン → F でミサイル、ミサイル切れなら機銃掃射 or 補給）が表示されます。
   命中すると「HIT」「MISSILE HIT!」が表示され、敵空母ゲージ（残り％表示）が光って揺れます。
3. **敵空母撃沈** — 体力ゲージをゼロにすると連鎖爆発のあと大爆発して沈没。ステージクリアで次の敵空母が出現します。
4. **帰還・着艦** — 燃料が少なくなると警告が出ます。緑の HOME マーカーを目指して飛び、L キーで着艦。
   アレスティングワイヤーで停止したら自動で給油・修理・弾薬補給が行われ、再び発艦できます。

燃料がゼロになるとエンジンが停止し滑空状態になります。墜落・撃墜で残機が減り、0 になるとゲームオーバーです。

ゲームオーバー画面には、スコア・称号・撃墜数や最高速度などの戦績表・次回へのヒントを表示します。「シェア」ボタンでは、スマホなど共有機能のある端末では共有シート（対応端末は最後の瞬間の画像つき）、それ以外では X の投稿画面が開きます。シェアには Web 版の URL（https://techgymjp.github.io/jet-fighter/）と、ハッシュタグ #JETSTRIKE #techgym が付きます（全言語）。

## Web 版の公開（GitHub Pages）

Web 版は https://techgymjp.github.io/jet-fighter/ で公開しています。既定ブランチに push すると `.github/workflows/pages.yml` が `npm run build` で `www/` を作り、GitHub Pages に載せます（Android アプリに同梱するのと同じファイルです）。
リポジトリの Settings → Pages の「Source」は「GitHub Actions」にします。

以前は Vercel で公開していました。Google Play・AdMob に登録済みの URL が Vercel を指していることがあるため、Vercel のプロジェクトと `vercel.json` は消さずに残しています（Vercel 側も同じ内容で更新され続けます）。

## Android 版（Google Play 配布用）

Google Play で公開中です：https://play.google.com/store/apps/details?id=jp.techgym.jetstrike

[Capacitor](https://capacitorjs.com/) でゲームのファイルをアプリ内に同梱しているため、ネットにつながっていなくても遊べます。

- 横画面固定・全画面表示（ステータスバー／ナビゲーションバーを隠す）
- プレイ中は画面が暗くならない
- Android の戻るボタンでポーズ（タイトル・結果画面ではアプリを終了）
- 別のアプリに切り替えると自動でポーズし、音も止まる
- 「シェア」は Android の共有メニューから LINE や X などを選べる
- 案内文はタッチ操作のボタン名で表示

アプリ ID は `jp.techgym.jetstrike` です（Google Play に一度公開すると変更できません）。

### 広告（Google AdMob）

Android アプリでのみ広告を表示します（Web 版には広告は出ません）。

| 広告 | タイミング |
| --- | --- |
| インタースティシャル（全画面） | ゲームオーバー後に「もう一度」を押したとき、2 回に 1 回 |
| リワード | 最後の残機を失ったときの「CONTINUE?」画面で「広告を見て続行」を選ぶと、残機 +1 で再出撃（1 ゲーム 1 回まで、10 秒で自動的にゲームオーバー） |
| バナー | アプリ（Android・iOS）のタイトル画面と結果画面の下部だけ（プレイ中・CONTINUE 画面・全画面広告の間は出さない）。画面の下にバナーの高さぶんの余白を取る |

- EU・英国など同意が必要な地域では、初回起動時に Google の同意確認画面が出ます。その地域では、タイトル画面の「広告の設定」から同意内容をいつでも変更できます。
- プライバシーポリシーへのリンクをタイトル画面に表示しています（日本語表示では https://techgym.jp/privacy-policy/ 、英語表示では https://techgym.jp/privacy-policy-en/ ）。Play Console の「アプリのコンテンツ」→「プライバシー ポリシー」には URL を 1 つしか登録できないので、日本語版を登録し、日本語版のページから英語版へリンクしておくと親切です。
- 広告 ID は `js/ads.js`、AdMob のアプリ ID は `android/app/src/main/res/values/strings.xml` にあります。
- 動作確認用 APK（Release の `jet-strike.apk`）は常に **Google のテスト広告** を表示します。自分でタップしても問題ありません。
- Google Play 用の .aab をビルドするときだけ、CI が `ADMOB_MODE=production` で本番の広告に切り替えます（`scripts/build-web.js` が `js/ads-config.js` を書き換えます）。
- 本番の広告を自分でタップするとアカウント停止の対象になるので注意してください。

### ビルド方法

**GitHub Actions（自動）**: Web 版や `android/` を変更して push すると、`.github/workflows/android.yml` が動作確認用の APK を作ります。
既定ブランチのビルドは GitHub の Release（`android-latest`）に自動で載るので、Android 端末で次の URL を開くか QR コードを読み取るだけで最新版をダウンロードできます。

https://github.com/techgymjp/jet-fighter/releases/latest/download/jet-strike.apk

<img src="docs/apk-qr.png" alt="APK ダウンロード用 QR コード" width="180">

ダウンロードした `jet-strike.apk` を開き、「提供元不明のアプリ」のインストールを許可するとインストールできます。
動作確認用の署名鍵（`android/app/debug.keystore`）はリポジトリで固定しているので、新しいビルドもアンインストールせずに上書きインストールできます。
（Release に載る APK はデバッグ版です。Google Play には下の手順で作る署名済み .aab を使います）

**手元の PC（Android Studio）**:

```bash
npm ci
npm run android:sync   # Web ファイルを www/ にまとめて Android プロジェクトへコピー
npm run android:open   # Android Studio で開く
```

### Google Play へ公開する手順

1. アップロード鍵を作成し、安全な場所に保管する（Java が必要。Mac は https://adoptium.net/ の Temurin を入れる。なくした場合は Play Console からリセットを申請できるが時間がかかる）
   ```bash
   keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   base64 -w0 upload.jks > upload.jks.base64          # Linux
   base64 -i upload.jks | tr -d '\n' | pbcopy          # macOS（クリップボードにコピー）
   ```
2. GitHub のリポジトリの Settings → Secrets and variables → Actions に次の 4 つを登録する
   | 名前 | 内容 |
   | --- | --- |
   | `ANDROID_KEYSTORE_BASE64` | `upload.jks.base64` の中身 |
   | `ANDROID_KEYSTORE_PASSWORD` | キーストアのパスワード |
   | `ANDROID_KEY_ALIAS` | `upload`（作成時に指定した別名） |
   | `ANDROID_KEY_PASSWORD` | 鍵のパスワード |
3. Actions の「Android build」を実行すると、署名済みの `jet-strike-release-aab`（.aab）ができる
4. [Google Play Console](https://play.google.com/console) でアプリを作成し、.aab をアップロードする
   （ストア掲載情報・スクリーンショット・プライバシーポリシー・コンテンツのレーティングなどの入力が必要です。
   広告を入れているので「広告を含む」の申告、データセーフティでの広告 ID の申告、デベロッパーのサイトへの app-ads.txt の設置も必要です）

ストアに載せる画像（アイコン・フィーチャーグラフィック・日英のスクリーンショット）と掲載文の下書きは `docs/store/` にあります（`docs/store/listing.md`）。
15 言語の Google Play 用素材は `docs/store/play/<言語コード>/`（`screenshots/1.jpg`〜`6.jpg` 1920×1080 と `feature-graphic.png` 1024×500）、掲載文の案は `docs/store/listings/listings.json` にあり、techgymjp/play-publisher の「Upload store listing」で登録します。

バージョン番号（versionCode）は Actions の実行回数が自動で使われます。表示用のバージョン名は `package.json` の `version` です。

## iOS 版（App Store 配布用）

Android 版と同じ Capacitor で、`ios/` に iOS のプロジェクトを入れています（Bundle ID は `jp.techgym.jetstrike`、iPhone の横画面固定）。

- 広告は AdMob の iOS 用のアプリ・広告ユニットを使います（`js/ads.js` で OS ごとに切り替え）。起動時、同意確認のあとに「トラッキングの許可」（App Tracking Transparency）の確認画面を出します
- `npm run ios:sync` はテスト広告、`npm run ios:release` は本番広告で、ゲームのファイルを iOS のプロジェクトにコピーします
- ビルドとアップロードは Mac の Xcode で行います。手順は `docs/IOS_BUILD.md` にあります
- GitHub Actions（`.github/workflows/ios.yml`）が、push のたびに iOS 版がビルドできるかを確認します（署名なし）

## スピード感・爽快感の演出

- 速度に応じて広がる視野角（FOV）、流れるスピードライン、周辺減光、カメラ振動
- マッハ 1 突破時のベイパーコーン（衝撃雲）とソニックブーム
- 低空飛行時の海面の水しぶき、急旋回時の翼端ベイパー
- 爆発：閃光・火球・火花・黒煙・炎を引く破片・衝撃波リング・閃光ライト・水柱
- 撃墜した敵機は炎上しながら墜落し、海面で水柱を上げます
- 効果音は WebAudio で合成（外部音声ファイルなし）

## ライセンス

All rights reserved. 著作権はテックジム株式会社に帰属します。無断での複製・改変・再配布、Web サイトやアプリとしての公開を禁止します。ただし、テックジムの受講生が学習目的で複製・改変することは許可します（商用利用は不可。詳しくは `LICENSE`）。
同梱の Three.js は MIT License です（`js/vendor/THREE_LICENSE`）。

## ファイル構成

```
index.html        画面構成（HUD・タイトル・タッチ操作）
css/style.css     スタイル
js/main.js        ゲームロジック（飛行・戦闘・着艦・給油・敵 AI・HUD）
js/effects.js     爆発・煙・曳光弾・スピードラインなどのエフェクト
js/models.js      戦闘機・空母・海・空・雲のモデル生成
js/audio.js       効果音（WebAudio 合成）
js/ads.js         Google AdMob 広告（Android アプリのみ）
js/ads-config.js  広告のモード（test / production）
js/i18n.js        表示言語の選び方・切り替え
js/lang/*.js      15 言語の文言（言語ごとに 1 ファイル）
js/vendor/        Three.js r160（MIT License）
icon.svg          アプリアイコンの元画像（assets/ に Android 用の元画像）
android/          Android アプリのプロジェクト（Capacitor）
scripts/          Android に同梱する Web ファイルを www/ にまとめるスクリプト
```
