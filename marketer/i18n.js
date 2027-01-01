/* RD Marketer page: English / Filipino (2026-12-12, Booking App Code update 67).
 * The page is written in English. With Filipino chosen, every text on the page (text nodes and the placeholder, aria-label,
 * title and alt attributes) is looked up in FIL, then in the PAT patterns (texts with numbers or names in them), and
 * replaced; a MutationObserver does the same for anything the page adds or changes later (messages, pop-ups, the loader).
 * The English text is kept, so switching back restores it at once. confirm(), alert() and prompt() are translated too.
 * Texts inside [translate="no"], inputs and text areas (what the marketer typed) are never touched.
 * The choice: localStorage rd_mk_lang = {l: 'en' | 'fil', t: ms chosen}; portal.js saves it with the account (mkSaveLang)
 * and takes a newer choice from mkGet (lang, langAt). Never chosen = the phone's language (Filipino / Tagalog = fil).
 * Switches: any element with data-lang="en" / "fil" (the sign-in pill, the link step pill, Settings > Wika / Language). */
(function () {
  'use strict';
  var KEY = 'rd_mk_lang';
  var FIL = {
    /* 2026-12-13: sign-up details */
    'Saved from your sign-up': 'Naka-save mula sa sign-up mo',
    'These fill your Profile & Link page. You can change them anytime.': 'Ilalagay ang mga ito sa Profile & Link page mo. Puwede mo itong palitan kahit kailan.',
    'Filled in from your sign-up. Press Save profile to keep it.': 'Galing sa sign-up mo. Pindutin ang I-save ang Profile para ma-save.',
    'Your link is saved. Your name, mobile number and email from sign-up are filled in. Next: add your profile photo, then press Save profile.': 'Na-save na ang link mo. Nakalagay na ang pangalan, mobile number at email mo mula sa sign-up. Next: ilagay ang profile photo mo, tapos pindutin ang I-save ang Profile.',
    /* sign-in */
    'Marketer page - RD Booking Management System': 'Marketer page - RD Booking Management System',
    'Sign in to manage your profile and the resorts you promote.': 'Mag-sign in para ma-manage ang profile mo at ang mga resort na pino-promote mo.',
    'Email address': 'Email address',
    'License key': 'License key',
    '6-digit PIN': '6-digit na PIN',
    'Sign in': 'Mag-sign in',
    'Sign in with a license key instead': 'Mag-sign in gamit ang license key',
    'Sign in with your email and PIN instead': 'Mag-sign in gamit ang email at PIN',
    'No account yet?': 'Wala ka pang account?',
    'Start a free demo': 'Mag-start ng libreng demo',
    'as a Resort Marketer.': 'bilang Resort Marketer.',
    'Forgot your PIN? Contact us and we will email you a temporary PIN.': 'Nakalimutan ang PIN? Mag-message sa amin at ie-email namin sa ’yo ang pansamantalang PIN.',
    'Forgot your PIN? Contact us and we will email you a temporary PIN. ·': 'Nakalimutan ang PIN? Mag-message sa amin at ie-email namin sa ’yo ang pansamantalang PIN. ·',
    'Welcome back': 'Welcome back!',
    'Login with Face ID': 'Mag-login gamit ang Face ID',
    'or enter your PIN': 'o i-type ang PIN mo',
    'Enter your 6-digit PIN': 'I-type ang 6-digit na PIN mo',
    'Not you? Sign in with another account': 'Hindi ikaw? Mag-sign in sa ibang account',
    'Backspace': 'Burahin',
    'Language': 'Wika',
    'Wika / Language': 'Wika / Language',
    'Checking your account...': 'Tsine-check ang account mo...',
    'Signing in...': 'Nagsa-sign in...',
    'Loading resort portfolio...': 'Nilo-load ang resort portfolio mo...',
    'The server link is not set.': 'Hindi pa naka-set ang server link.',
    'The server did not answer.': 'Hindi sumagot ang server.',
    'This key is not a Resort Marketer account.': 'Hindi pang-Resort Marketer na account ang key na ito.',
    'Your plan is not active. Sign in again to see why.': 'Hindi active ang plan mo. Mag-sign in ulit para makita kung bakit.',
    'Please sign in again.': 'Paki-sign in ulit.',
    'Renew online': 'Mag-renew online',
    'Email us': 'Mag-email sa amin',
    'Your plan has ended. Your page is hidden until you renew.': 'Tapos na ang plan mo. Naka-hide ang page mo hangga’t hindi ka nagre-renew.',
    'Access has been turned off. Please contact us.': 'Naka-off ang access mo. Paki-contact kami.',
    'That license key is not recognised.': 'Hindi kilala ang license key na ’yan.',
    'The license key is not recognised.': 'Hindi kilala ang license key.',
    'The subscription server could not be reached. Try again in a few minutes.': 'Hindi ma-reach ang subscription server. Subukan ulit after ilang minuto.',
    'The subscription server could not be reached. Please try again in a few minutes.': 'Hindi ma-reach ang subscription server. Subukan ulit after ilang minuto.',
    'Your account could not be opened. Please contact us.': 'Hindi mabuksan ang account mo. Paki-contact kami.',
    'That key could not be checked.': 'Hindi ma-check ang key na ’yan.',
    'This is a Resort Owner key. Sign in at rdbookingms.com instead.': 'Pang-Resort Owner ang key na ito. Sa rdbookingms.com ka mag-sign in.',
    'Renew now — pay by QR': 'Mag-renew na — bayad gamit ang QR',
    'Your account is not ready yet. Please contact us.': 'Hindi pa ready ang account mo. Paki-contact kami.',
    'That email and PIN do not match.': 'Hindi tugma ang email at PIN.',
    'Enter the license key from your email, for example BK-1A2B-3C4D-5E6F.': 'I-type ang license key na nasa email mo, halimbawa BK-1A2B-3C4D-5E6F.',
    'Enter the email address you registered with.': 'I-type ang email address na ginamit mo sa pag-register.',
    'Enter your 6-digit PIN.': 'I-type ang 6-digit na PIN mo.',
    'Please enter a valid email address.': 'Maglagay ng tamang email address.',
    'Please check the email address.': 'Paki-check ang email address.',
    'Please enter the license key exactly as you received it, for example BK-1A2B-3C4D-5E6F.': 'I-type ang license key nang eksakto kung paano mo natanggap, halimbawa BK-1A2B-3C4D-5E6F.',
    'That choice has expired. Please sign in again.': 'Expired na ang pinili mo. Paki-sign in ulit.',
    'Too many sign-ins right now. Please try again in a minute.': 'Sobrang daming nagsa-sign in ngayon. Subukan ulit after isang minuto.',
    'Too many tries. Please wait 15 minutes, or sign in with your license key.': 'Sobrang daming subok. Maghintay ng 15 minuto, o mag-sign in gamit ang license key mo.',
    'Too many failed biometric sign-ins. Use your PIN, or wait 5 minutes.': 'Sobrang daming palpak na biometric sign-in. Gamitin ang PIN mo, o maghintay ng 5 minuto.',
    'That took too long. Please try again.': 'Natagalan. Subukan ulit.',
    'This client is not a Resort Marketer.': 'Hindi Resort Marketer ang account na ito.',
    'Home': 'Home',
    'MARKETER': 'MARKETER',
    'Marketer': 'Marketer',
    'Sign out': 'Mag-sign out',
    'Privacy': 'Privacy',
    'Terms': 'Terms',
    /* tabs */
    'Profile & Link': 'Profile at Link',
    'Profile': 'Profile',
    'My Resorts': 'Mga Resort Ko',
    'Resorts': 'Resorts',
    'Subscription': 'Subscription',
    'Plan': 'Plan',
    'Security & Settings': 'Security at Settings',
    'Settings': 'Settings',
    /* profile and link */
    'Your public link': 'Ang public link mo',
    'Required.': 'Kailangan.',
    'Choose your page address before you share your resorts. It is set': 'Piliin ang address ng page mo bago mo i-share ang mga resort mo.',
    'once': 'Isang beses lang',
    ': after you save it, only the RD Booking team (License Admin) can change it.': 'ito itatakda: kapag na-save na, ang RD Booking team (License Admin) lang ang puwedeng magpalit nito.',
    'Public name (your page address)': 'Public name (address ng page mo)',
    'Create my public link': 'Gawin ang public link ko',
    'Share': 'I-share',
    'Copy': 'Kopyahin',
    'Open': 'Buksan',
    'QR Code': 'QR Code',
    'Locked. To change it, contact RD Booking (License Admin).': 'Naka-lock. Para mapalitan, i-contact ang RD Booking (License Admin).',
    'Your public link is locked. To change it, contact RD Booking (License Admin).': 'Naka-lock ang public link mo. Para mapalitan, i-contact ang RD Booking (License Admin).',
    'Change photo': 'Palitan ang larawan',
    'Remove': 'Tanggalin',
    'A clear face or logo, shown at the top of your page.': 'Malinaw na mukha o logo, makikita sa itaas ng page mo.',
    'Marketer name': 'Pangalan bilang marketer',
    'Base location (optional)': 'Base location (optional)',
    'About you (optional)': 'Tungkol sa ’yo (optional)',
    'Facebook or Messenger link': 'Facebook o Messenger link',
    'Mobile number': 'Mobile number',
    '+ Add Mobile Number': '+ Magdagdag ng Mobile Number',
    'Another mobile number': 'Isa pang mobile number',
    'Remove this number': 'Tanggalin ang number na ito',
    'Up to 4 numbers. When guests tap Call or Text on your page, they choose which one.': 'Hanggang 4 na number. Kapag pinindot ng guest ang Call o Text sa page mo, sila ang pipili kung alin.',
    'Email': 'Email',
    'Contacts you leave empty are hidden on your page.': 'Hindi lalabas sa page mo ang mga contact na iniwan mong blangko.',
    'Guest Details Template (After Down Payment)': 'Template ng Guest Details (Pagkatapos ng Down Payment)',
    'Guests copy this from your public page and send it back filled in. Use one line per detail. A': 'Kokopyahin ito ng guest mula sa public page mo at ibabalik nang may sagot. Isang linya bawat detalye. Ang linyang',
    'Resort:': 'Resort:',
    'line is filled in with the resort the guest has open.': 'ay kusang lalagyan ng resort na binubuksan ng guest.',
    'Reset to default': 'Ibalik sa default',
    'Show the down-payment bar on my public page': 'Ipakita ang down-payment bar sa public page ko',
    'Show my page to the public': 'Ipakita ang page ko sa publiko',
    'Save profile': 'I-save ang Profile',
    'Public Link Preview Card': 'Preview Card ng Public Link',
    'optional': 'optional',
    'The picture people see when your link is shared on Messenger, Facebook, Viber or WhatsApp. Upload a banner (best at 1200 × 630). Your profile photo can be shown in a circle in the middle. Without a banner, your profile photo is used.': 'Ito ang larawang makikita kapag na-share ang link mo sa Messenger, Facebook, Viber o WhatsApp. Mag-upload ng banner (pinakamaganda sa 1200 × 630). Puwedeng ipakita ang profile photo mo sa bilog sa gitna. Kung walang banner, ang profile photo mo ang gagamitin.',
    'Overlay Profile Picture in Center': 'Ilagay ang Profile Picture sa Gitna',
    'Your profile photo in a circle on the banner. Drag it to move it.': 'Ang profile photo mo sa bilog sa banner. I-drag para ilipat.',
    'Center the photo': 'Igitna ang larawan',
    'Drag the round photo on the card, or select it and use the arrow keys.': 'I-drag ang bilog na larawan sa card, o piliin ito at gamitin ang arrow keys.',
    'Add a profile photo above to show it in the middle of your card.': 'Maglagay muna ng profile photo sa itaas para lumabas ito sa gitna ng card mo.',
    'Upload image': 'I-upload ang Larawan',
    'Save Preview Card': 'I-save ang Preview Card',
    'How your link will look': 'Ganito ang itsura ng link mo',
    'Refresh Facebook preview': 'I-refresh ang Facebook preview',
    'Copy share link': 'Kopyahin ang share link',
    'Facebook and Messenger keep their own copy of a link preview: open Refresh Facebook preview and tap': 'May sariling kopya ng link preview ang Facebook at Messenger: buksan ang I-refresh ang Facebook preview at pindutin ang',
    'Scrape Again': 'Scrape Again',
    'once the update is live.': 'kapag live na ang update.',
    'Working on your card...': 'Inaayos ang card mo...',
    'Drawing your card...': 'Ginagawa ang card mo...',
    'Your name': 'Pangalan mo',
    'Drag the photo to place it': 'I-drag ang larawan para ipuwesto',
    'Profile photo position on the card. Drag it, or use the arrow keys.': 'Puwesto ng profile photo sa card. I-drag, o gamitin ang arrow keys.',
    'Not saved yet. Press Save Preview Card.': 'Hindi pa naka-save. Pindutin ang I-save ang Preview Card.',
    'Your preview card is saved.': 'Naka-save na ang preview card mo.',
    'No preview card saved: your profile photo is used.': 'Walang naka-save na preview card: ang profile photo mo ang gagamitin.',
    'No preview card or profile photo yet: the first photo of your resorts is used.': 'Wala pang preview card o profile photo: ang unang larawan ng mga resort mo ang gagamitin.',
    'A picture could not be loaded. Please try again.': 'Hindi ma-load ang isang larawan. Subukan ulit.',
    'A picture could not be read.': 'Hindi mabasa ang isang larawan.',
    'Center': 'Gitna',
    '✓ Saved. Your link preview updates in about 2 minutes.': '✓ Na-save na. Mag-a-update ang link preview mo sa loob ng mga 2 minuto.',
    '✓ Saved. Your link preview updates within the hour.': '✓ Na-save na. Mag-a-update ang link preview mo sa loob ng isang oras.',
    'Position your banner': 'Ipuwesto ang banner mo',
    'Preview card removed. Your profile photo is used.': 'Natanggal na ang preview card. Ang profile photo mo ang gagamitin.',
    'Preview card removed': 'Natanggal na ang preview card',
    'Uploading your preview card...': 'Ina-upload ang preview card mo...',
    'Preview card saved.': 'Na-save na ang preview card.',
    'Preview card saved': 'Na-save na ang preview card',
    'Updating your preview card...': 'Ina-update ang preview card mo...',
    'Preview card updated': 'Na-update na ang preview card',
    'Saving your preview card...': 'Sine-save ang preview card mo...',
    'That banner is no longer available. Please upload it again.': 'Wala na ang banner na ’yan. Paki-upload ulit.',
    'Upload the banner first.': 'I-upload muna ang banner.',
    'This is your page address.': 'Ito ang address ng page mo.',
    'That name is taken.': 'May gumagamit na ng pangalang ’yan.',
    'That name is taken. Try another.': 'May gumagamit na ng pangalang ’yan. Sumubok ng iba.',
    'Use at least 3 letters or numbers.': 'Gumamit ng kahit 3 letra o numero.',
    'Type the name you want, like your own name.': 'I-type ang pangalang gusto mo, gaya ng sarili mong pangalan.',
    'Could not check the name. Try again.': 'Hindi ma-check ang pangalan. Subukan ulit.',
    'Uploading your photo...': 'Ina-upload ang larawan mo...',
    'Photo ready. Press Save profile to keep it.': 'Ready na ang larawan. Pindutin ang I-save ang Profile para hindi mawala.',
    'Press Save profile to remove the photo.': 'Pindutin ang I-save ang Profile para matanggal ang larawan.',
    'Create your public link first (at the top).': 'Gawin muna ang public link mo (nasa itaas).',
    'Saving your profile...': 'Sine-save ang profile mo...',
    'Saving changes...': 'Sine-save ang mga pagbabago...',
    'Saved. Your page is live.': 'Na-save na. Live na ang page mo.',
    'Saved. Your page is hidden for now.': 'Na-save na. Naka-hide muna ang page mo.',
    'Profile saved': 'Na-save na ang profile',
    'Link copied': 'Nakopya na ang link',
    'Copy your page link:': 'Kopyahin ang link ng page mo:',
    'See the resorts I promote:': 'Silipin ang mga resort na pino-promote ko:',
    'The QR code could not load. Check your connection.': 'Hindi ma-load ang QR code. I-check ang internet mo.',
    'Please enter your marketer name.': 'Ilagay ang pangalan mo bilang marketer.',
    'Choose the public name of your page.': 'Piliin ang public name ng page mo.',
    'The Facebook / Messenger link must be a facebook.com, fb.com, messenger.com or m.me address.': 'Dapat facebook.com, fb.com, messenger.com o m.me address ang Facebook / Messenger link.',
    'That picture is no longer available. Please upload it again.': 'Wala na ang larawang ’yan. Paki-upload ulit.',
    'That picture is too large. Please choose a smaller one.': 'Sobrang laki ng larawan. Pumili ng mas maliit.',
    'The picture is too large.': 'Sobrang laki ng larawan.',
    'Upload the picture first.': 'I-upload muna ang larawan.',
    'Not a picture.': 'Hindi larawan ito.',
    'Too many uploads in a short time. Please try again in an hour.': 'Sobrang daming upload sa maikling oras. Subukan ulit after isang oras.',
    'Too many changes. Please try again in an hour.': 'Sobrang daming pagbabago. Subukan ulit after isang oras.',
    /* first-time link step */
    'Step 1 of 2 · Required': 'Step 1 sa 2 · Kailangan',
    'Create your public link': 'Gawin ang public link mo',
    'This is your public portfolio page. You will share it with guests and on your Facebook, Instagram and TikTok pages. It shows all the resorts you promote, with photos and your contact details.': 'Ito ang public portfolio page mo. I-share mo ito sa mga guest at sa Facebook, Instagram at TikTok mo. Makikita rito ang lahat ng resort na pino-promote mo, kasama ang mga larawan at contact details mo.',
    'Example': 'Halimbawa',
    'Short form that also works: rdbookingms.com/anna-marie-martinez': 'Puwede rin ang maikling bersyon: rdbookingms.com/anna-marie-martinez',
    '📣 Facebook bio': '📣 Facebook bio',
    '💬 Messenger replies': '💬 Sagot sa Messenger',
    '📱 TikTok / IG link': '📱 TikTok / IG link',
    'Your marketer name': 'Pangalan mo bilang marketer',
    'Your link name': 'Pangalan ng link mo',
    '🔒 You choose this once. After saving, only RD Booking support can change it.': '🔒 Isang beses mo lang ito pipiliin. Hindi na ito mababago kapag na-save na; ang RD Booking support lang ang puwedeng magpalit nito.',
    'Save my link': 'I-save ang link ko',
    'Save this link for good?': 'I-save na ba ang link na ito for good?',
    'Your public link': 'Ang public link mo',
    'cannot be changed once saved': 'hindi na ito mababago kapag na-save na',
    '. Only the RD Booking License Admin can change it later.': '. Ang RD Booking License Admin lang ang puwedeng magpalit nito.',
    'Yes, save it': 'Oo, i-save na',
    'Go back and edit': 'Bumalik at i-edit',
    'Saving your link...': 'Sine-save ang link mo...',
    'Your link is saved. Next: add your profile photo and contact details, then press Save profile.': 'Na-save na ang link mo. Next: ilagay ang profile photo at contact details mo, tapos pindutin ang I-save ang Profile.',
    'Lock your public link?': 'I-lock na ba ang public link mo?',
    'Your page will be at': 'Dito makikita ang page mo:',
    'Once saved, you can’t change it yourself. Only the RD Booking team (License Admin) can change it later, and then the old link stops working.': 'Kapag na-save na, hindi mo na ito mapapalitan. Ang RD Booking team (License Admin) lang ang puwedeng magpalit nito, at hindi na gagana ang lumang link.',
    "Once saved, you can't change it yourself. Only the RD Booking team (License Admin) can change it later, and then the old link stops working.": 'Kapag na-save na, hindi mo na ito mapapalitan. Ang RD Booking team (License Admin) lang ang puwedeng magpalit nito, at hindi na gagana ang lumang link.',
    'Go back': 'Bumalik',
    'Save and lock': 'I-save at i-lock',
    'Scan to open your page': 'I-scan para buksan ang page mo',
    'Download': 'I-download',
    'Close': 'Isara',
    'QR code': 'QR code',
    'Preparing download...': 'Inihahanda ang download...',
    'QR code downloaded.': 'Na-download na ang QR code.',
    'The download did not finish. Please try again.': 'Hindi natapos ang download. Subukan ulit.',
    /* my resorts */
    'My resorts': 'Mga resort ko',
    'Create your public link first.': 'Gawin muna ang public link mo.',
    'Your resorts can be added now, but your page goes live only after you create its link.': 'Puwede mo nang idagdag ang mga resort mo, pero magla-live lang ang page mo kapag nagawa mo na ang link nito.',
    'Create my link': 'Gawin ang link ko',
    '+ Add a resort': '+ Magdagdag ng resort',
    'Resort slots': 'Resort slots',
    'All slots are used. Add extra resorts when you renew, or choose a plan with more.': 'Puno na ang lahat ng slot. Magdagdag ng extra resorts pag nag-renew ka, o pumili ng plan na mas marami.',
    'Manage my resorts': 'I-manage ang mga resort ko',
    'Please contact us to show more.': 'Paki-contact kami para makapagpakita ng mas marami.',
    'Choose a plan to show more resorts.': 'Pumili ng plan para makapagpakita ng mas maraming resort.',
    'Ask for more and the extra resorts are added after payment.': 'Humingi ng dagdag at idadagdag ang extra resorts pagkatapos magbayad.',
    'Ask for 1 more resort': 'Humingi ng 1 pang resort',
    'Hide plans': 'Itago ang mga plan',
    'See plans': 'Tingnan ang mga plan',
    'You can add another resort': 'Puwede ka nang magdagdag ng isa pang resort',
    'Your request is already waiting': 'Naghihintay na ang request mo',
    'Request sent. We will let you know by email.': 'Naipadala na ang request. Sasabihan ka namin sa email.',
    'Sending your request...': 'Pinapadala ang request mo...',
    'Please contact us to add more resorts.': 'Paki-contact kami para makapagdagdag ng resort.',
    'Extra resorts need a paid plan. Choose a plan first.': 'Kailangan ng bayad na plan para sa extra resorts. Pumili muna ng plan.',
    'The request could not be sent. Please try again in a few minutes.': 'Hindi maipadala ang request. Subukan ulit after ilang minuto.',
    'No resorts yet. Add the first resort you promote, with its logo and photos.': 'Wala pang resort. Idagdag ang unang resort na pino-promote mo, kasama ang logo at mga larawan nito.',
    'Resort deleted': 'Na-delete na ang resort',
    'Edit resort': 'I-edit ang resort',
    'Edit': 'I-edit',
    'Delete': 'I-delete',
    'Add a resort': 'Magdagdag ng resort',
    'Leave without saving? Photos you added here are not kept.': 'Aalis nang hindi nagse-save? Hindi mase-save ang mga larawang idinagdag mo rito.',
    'Saving the order...': 'Sine-save ang pagkakasunod-sunod...',
    /* resort editor */
    'Resort': 'Resort',
    'No logo': 'Walang logo',
    'Upload logo': 'I-upload ang Logo',
    'Resort name': 'Pangalan ng resort',
    'Location (optional)': 'Lokasyon (optional)',
    'Resort address (optional)': 'Address ng resort (optional)',
    'Google Maps link or coordinates (optional)': 'Google Maps link o coordinates (optional)',
    'Guests tap the address on your page to open it in their Maps app. Without a link, the address itself is searched.': 'Pipindutin ng guest ang address sa page mo para mabuksan ito sa Maps app nila. Kung walang link, ang address mismo ang hahanapin.',
    'Highlight (optional)': 'Highlight (optional)',
    'Shown on the resort’s cover photo, with the place.': 'Makikita sa cover photo ng resort, kasama ang lugar.',
    "Shown on the resort's cover photo, with the place.": 'Makikita sa cover photo ng resort, kasama ang lugar.',
    'Max guests (optional)': 'Max na guest (optional)',
    'Bedrooms (optional)': 'Mga kwarto (optional)',
    'Amenities (optional)': 'Amenities (optional)',
    'Add': 'Idagdag',
    'Rates': 'Rates',
    'Price ranges by number of guests and day of the week. Guests see them with': 'Presyo ayon sa dami ng guest at araw ng linggo. Makikita ito ng guest sa',
    'See Rates': 'See Rates',
    '+ Add a rate': '+ Magdagdag ng rate',
    'Description / Things to Know': 'Description / Mga Dapat Malaman',
    'one item per line': 'isang item bawat linya',
    'List marker style on your public page (an empty line stays an empty line):': 'Istilo ng marker sa public page mo (ang blangkong linya ay mananatiling blangko):',
    'Bullet': 'Bullet',
    'Arrow': 'Arrow',
    'Dash': 'Dash',
    'None': 'Wala',
    'Photos': 'Mga Larawan',
    'Cancel': 'I-cancel',
    'Save resort': 'I-save ang Resort',
    'Type one and press Add': 'Mag-type ng isa at pindutin ang Idagdag',
    'Common amenities': 'Mga karaniwang amenities',
    'What guests get: rooms, pool, rates to ask about, rules...': 'Ano ang makukuha ng guest: kwarto, pool, rates na puwedeng itanong, rules...',
    'Bedrooms': 'Mga kwarto',
    'Kitchen': 'Kusina',
    'Bathrooms': 'Mga banyo',
    'Amenities': 'Amenities',
    'Any day': 'Kahit anong araw',
    'Holidays only': 'Holidays lang',
    'Guests': 'Guest',
    'Guests from': 'Guest mula',
    'Guests up to': 'Guest hanggang',
    'Day of the week': 'Araw ng linggo',
    'Other (type it)…': 'Iba pa (i-type)…',
    'e.g. Christmas week': 'hal. Christmas week',
    'Price (₱)': 'Presyo (₱)',
    'Lowest price': 'Pinakamababang presyo',
    'Highest price (optional)': 'Pinakamataas na presyo (optional)',
    'Remove this rate': 'Tanggalin ang rate na ito',
    'Mon–Thu': 'Lun–Huw', 'Fri–Sun': 'Biy–Lin', 'Weekdays': 'Weekdays', 'Weekends': 'Weekends',
    'Swimming pool': 'Swimming pool', 'Kiddie pool': 'Kiddie pool', 'Hot spring pool': 'Hot spring pool', 'Videoke': 'Videoke',
    'Billiards': 'Billiards', 'Grill area': 'Ihawan', 'Parking': 'Parking', 'Beach access': 'Beach access', 'Function hall': 'Function hall',
    'One folder for all of this resort’s photos. Drag photos to change their order (on a phone, hold a photo or use its grip). The first photo is the cover.': 'Iisang folder para sa lahat ng larawan ng resort na ito. I-drag ang mga larawan para palitan ang ayos (sa phone, pindutin nang matagal ang larawan o gamitin ang grip nito). Ang unang larawan ang cover.',
    "One folder for all of this resort's photos. Drag photos to change their order (on a phone, hold a photo or use its grip). The first photo is the cover.": 'Iisang folder para sa lahat ng larawan ng resort na ito. I-drag ang mga larawan para palitan ang ayos (sa phone, pindutin nang matagal ang larawan o gamitin ang grip nito). Ang unang larawan ang cover.',
    'Resort Gallery': 'Resort Gallery',
    'Section name': 'Pangalan ng section',
    'No photo sections yet.': 'Wala pang photo section.',
    '+ Another section': '+ Isa pang section',
    '+ Add photos': '+ Magdagdag ng Larawan',
    'Limit reached. Remove a photo to add another.': 'Abot na sa limit. Magtanggal ng larawan para makapagdagdag.',
    'New photo order. Press Save resort to keep it.': 'Bagong ayos ng larawan. Pindutin ang I-save ang Resort para hindi mawala.',
    'Cover': 'Cover',
    'Position your resort logo': 'Ipuwesto ang logo ng resort mo',
    'Uploading the logo...': 'Ina-upload ang logo...',
    'Logo ready. Press Save resort to keep it.': 'Ready na ang logo. Pindutin ang I-save ang Resort para hindi mawala.',
    'Please enter the resort name.': 'Ilagay ang pangalan ng resort.',
    'The map must be a Google Maps link or coordinates like 14.1913, 121.1626.': 'Dapat Google Maps link o coordinates ang map, gaya ng 14.1913, 121.1626.',
    'Resort saved': 'Na-save na ang resort',
    'Saving the resort...': 'Sine-save ang resort...',
    'Saved. Choose your public name in the Profile above to share your page.': 'Na-save na. Piliin ang public name mo sa Profile sa itaas para ma-share ang page mo.',
    'Uploading photos...': 'Ina-upload ang mga larawan...',
    /* crop */
    'Position your photo': 'Ipuwesto ang larawan mo',
    'Drag to move · pinch, scroll or use the slider to zoom': 'I-drag para ilipat · i-pinch, i-scroll o gamitin ang slider para mag-zoom',
    '● Circle': '● Bilog',
    '■ Square': '■ Parisukat',
    'Background': 'Background',
    'Fit whole logo': 'Ipakita ang buong logo',
    'Reset': 'I-reset',
    'Use photo': 'Gamitin ang larawan',
    'Use logo': 'Gamitin ang logo',
    'Photo. Arrow keys move it, plus and minus zoom.': 'Larawan. Ilipat gamit ang arrow keys, mag-zoom gamit ang plus at minus.',
    'Zoom': 'Zoom',
    'Logo frame': 'Frame ng logo',
    'Background around the logo': 'Background sa paligid ng logo',
    'White': 'Puti',
    'Dark': 'Madilim',
    'Teal': 'Teal',
    'Clear (no background)': 'Walang background',
    'Turn the photo': 'Iikot ang larawan',
    'Turn': 'Iikot',
    /* subscription */
    'How renewal works': 'Paano mag-renew',
    'Choose a plan': 'Pumili ng plan',
    'and any extra resorts you need.': 'at extra resorts kung kailangan mo.',
    'Scan the QR code': 'I-scan ang QR code',
    'with GCash, Maya or your bank app and pay the total.': 'gamit ang GCash, Maya o bank app mo at bayaran ang total.',
    'Send the receipt': 'Ipadala ang resibo',
    'screenshot with the reference number.': '(screenshot na may reference number).',
    'We confirm it': 'Kukumpirmahin namin',
    'within 48 hours and extend your plan. Your page stays on while we check.': 'sa loob ng 48 oras at ie-extend ang plan mo. Naka-on pa rin ang page mo habang tsine-check namin.',
    'Subscription & Renewal': 'Subscription at Renewal',
    'Lifetime': 'Lifetime',
    'Demo': 'Demo',
    'Lifetime plan': 'Lifetime plan',
    'Your free demo ends soon': 'Malapit nang matapos ang libreng demo mo',
    'Your plan ends soon': 'Malapit nang matapos ang plan mo',
    'Your page is hidden when the plan ends.': 'Mahi-hide ang page mo kapag natapos ang plan.',
    'Choose a plan — pay by QR': 'Pumili ng plan — bayad gamit ang QR',
    'Renew or upgrade — pay by QR': 'Mag-renew o mag-upgrade — bayad gamit ang QR',
    'Loading the payment details...': 'Nilo-load ang payment details...',
    'Loading plans...': 'Nilo-load ang mga plan...',
    'The payment details could not be loaded.': 'Hindi ma-load ang payment details.',
    'Receipt sent.': 'Naipadala na ang resibo.',
    'Your receipt is being checked.': 'Tsine-check na ang resibo mo.',
    '1. Choose your Resort Marketer plan': '1. Pumili ng Resort Marketer plan mo',
    'Extra resorts': 'Extra resorts',
    'Fewer extra resorts': 'Bawasan ang extra resorts',
    'More extra resorts': 'Dagdagan ang extra resorts',
    'Total to pay': 'Total na babayaran',
    'Choose a plan with us, then pay and upload the receipt here.': 'Pumili ng plan, tapos magbayad at i-upload ang resibo rito.',
    'No QR code has been set up yet. Pay using the contact details below, then upload your receipt here.': 'Wala pang naka-set na QR code. Magbayad gamit ang contact details sa ibaba, tapos i-upload ang resibo rito.',
    'Your receipt': 'Resibo mo',
    'Tap to change': 'Pindutin para palitan',
    'Tap to add the receipt screenshot': 'Pindutin para idagdag ang screenshot ng resibo',
    'JPG or PNG': 'JPG o PNG',
    'Amount paid': 'Halagang binayaran',
    'Reference no.': 'Reference no.',
    'e.g. 1029 384 7561': 'hal. 1029 384 7561',
    'Send for checking': 'Ipadala para ma-check',
    'That file is not a picture.': 'Hindi larawan ang file na ’yan.',
    'Add a picture of your receipt first.': 'Idagdag muna ang larawan ng resibo mo.',
    'Enter the amount you paid.': 'Ilagay ang halagang binayaran mo.',
    'The receipt could not be sent.': 'Hindi maipadala ang resibo.',
    'Sending your receipt...': 'Pinapadala ang resibo mo...',
    'Please choose a JPG or PNG picture of the receipt.': 'Pumili ng JPG o PNG na larawan ng resibo.',
    'Please wait a minute before uploading another receipt.': 'Maghintay ng isang minuto bago mag-upload ng isa pang resibo.',
    'The provider could not be reached. Please try again in a few minutes.': 'Hindi ma-reach ang provider. Subukan ulit after ilang minuto.',
    'The receipt was saved but the provider could not be told. Please try again in a few minutes.': 'Na-save ang resibo pero hindi ma-notify ang provider. Subukan ulit after ilang minuto.',
    'last day today': 'huling araw na ngayon',
    'Scan and pay': 'I-scan at magbayad',
    'Upload your receipt': 'I-upload ang resibo mo',
    /* settings */
    'Sign-in on this device': 'Pag-sign in sa device na ito',
    'Biometric login': 'Biometric login',
    'Checking this device...': 'Tsine-check ang device na ito...',
    'Turn on': 'I-on',
    'Turn off': 'I-off',
    'RD Marketer app': 'RD Marketer app',
    'Open your Marketer page from your home screen.': 'Buksan ang Marketer page mo mula sa home screen.',
    'Install': 'I-install',
    'Change your PIN': 'Palitan ang PIN mo',
    'Your 6-digit PIN signs you in to this page. After a change, biometric login has to be turned on again.': 'Ang 6-digit na PIN mo ang gamit sa pag-sign in sa page na ito. Pag pinalitan mo ito, kailangang i-on ulit ang biometric login.',
    'Current PIN': 'Kasalukuyang PIN',
    'New PIN': 'Bagong PIN',
    'Repeat new PIN': 'Ulitin ang bagong PIN',
    'Change PIN': 'Palitan ang PIN',
    'Changing your PIN...': 'Pinapalitan ang PIN mo...',
    'Account': 'Account',
    'Enter your current 6-digit PIN.': 'I-type ang kasalukuyang 6-digit na PIN mo.',
    'The new PIN must be exactly 6 digits.': 'Dapat eksaktong 6 digits ang bagong PIN.',
    'The two new PINs do not match.': 'Hindi magkapareho ang dalawang bagong PIN.',
    'The new PIN is the same as the current one.': 'Pareho lang ang bagong PIN sa kasalukuyan.',
    'Your PIN was changed. Use the new PIN the next time you sign in.': 'Napalitan na ang PIN mo. Gamitin ang bagong PIN sa susunod na pag-sign in.',
    'Your PIN was changed. Use the new PIN the next time you sign in. Biometric login was turned off; turn it on again above.': 'Napalitan na ang PIN mo. Gamitin ang bagong PIN sa susunod na pag-sign in. Na-off ang biometric login; i-on ulit sa itaas.',
    'Choose the language of your Marketer page. It is saved with your account, so your other devices use it too.': 'Piliin ang wika ng Marketer page mo. Naka-save ito sa account mo, kaya ganito rin sa iba mong device.',
    'Use English on this page': 'Use English on this page',
    'Gamitin ang Filipino (Tagalog / Taglish)': 'Gamitin ang Filipino (Tagalog / Taglish)',
    'Language saved. Your page is now in English.': 'Na-save ang wika. English na ang page mo.',
    /* biometrics */
    'Fingerprint login': 'Fingerprint login',
    'Android phone': 'Android phone',
    'Android tablet': 'Android tablet',
    'Phone': 'Phone',
    'Getting ready...': 'Inihahanda...',
    'Could not reach the server.': 'Hindi ma-reach ang server.',
    'Try again': 'Subukan ulit',
    'Biometric login was turned off for this device. Enter your PIN.': 'Na-off ang biometric login sa device na ito. I-type ang PIN mo.',
    'Biometric login is no longer set up for this device. Sign in with your PIN.': 'Hindi na naka-set up ang biometric login sa device na ito. Mag-sign in gamit ang PIN mo.',
    'Could not reach the server. Check your connection, then try again or use your PIN.': 'Hindi ma-reach ang server. I-check ang internet mo, tapos subukan ulit o gamitin ang PIN mo.',
    'Biometric sign-in could not be confirmed. Try again or use your PIN.': 'Hindi ma-confirm ang biometric sign-in. Subukan ulit o gamitin ang PIN mo.',
    'Open this page in Safari or Chrome to use biometric login.': 'Buksan ang page na ito sa Safari o Chrome para magamit ang biometric login.',
    'Works on iPhone, iPad and Android phones with Face ID, Touch ID or a fingerprint.': 'Gumagana sa iPhone, iPad at Android phone na may Face ID, Touch ID o fingerprint.',
    'Sign in without typing your PIN.': 'Mag-sign in nang hindi na tina-type ang PIN.',
    'Devices with biometric login': 'Mga device na may biometric login',
    'Remove biometric login from this device? It will sign in with the PIN.': 'Tanggalin ang biometric login sa device na ito? PIN na ang gagamitin sa pag-sign in.',
    'Removed': 'Natanggal na',
    'Could not get ready. Close this and try again.': 'Hindi maihanda. Isara ito at subukan ulit.',
    'Could not reach the server. Close this and try again.': 'Hindi ma-reach ang server. Isara ito at subukan ulit.',
    'Getting ready again. Tap the button once more.': 'Inihahanda ulit. Pindutin ulit ang button.',
    'Could not turn it on.': 'Hindi ma-on.',
    'It was canceled. Tap the button to try again.': 'Na-cancel. Pindutin ang button para subukan ulit.',
    'Turning on biometrics...': 'Ino-on ang biometrics...',
    'Removing the device...': 'Tinatanggal ang device...',
    'Sign in with Face ID?': 'Mag-sign in gamit ang Face ID?',
    'Next time you open your Marketer page, use Face ID instead of typing your PIN. Your PIN still works.': 'Sa susunod na buksan mo ang Marketer page mo, Face ID na ang gamitin imbes na i-type ang PIN. Gagana pa rin ang PIN mo.',
    'Not now': 'Mamaya na',
    'Biometric login is not available in Provider view.': 'Hindi puwede ang biometric login sa Provider view.',
    'Login with Biometrics': 'Mag-login gamit ang Biometrics',
    /* install */
    'Install RD Marketer': 'I-install ang RD Marketer',
    'Add RD Marketer to your Home Screen': 'Idagdag ang RD Marketer sa Home Screen mo',
    'Got it': 'Sige',
    "Don't show again": 'Huwag nang ipakita ulit',
    'Don’t show again': 'Huwag nang ipakita ulit',
    'Show me how': 'Paano?',
    /* loader and exit */
    'Working...': 'Sandali lang...',
    'Please wait, this takes a few seconds.': 'Sandali lang, ilang segundo lang ito.',
    'Please keep this page open.': 'Huwag munang isara ang page na ito.',
    'Exit RD Marketer?': 'Lalabas na sa RD Marketer?',
    'Are you sure you want to leave the app?': 'Sigurado ka bang gusto mong lumabas?',
    'Exit': 'Lumabas',
    'Press Back again to close RD Marketer': 'Pindutin ulit ang Back para isara ang RD Marketer',
    'Not available here.': 'Hindi available dito.',
    'This page is not available.': 'Hindi available ang page na ito.',
    'per month': 'kada buwan', 'per year': 'kada taon', 'one time': 'isang beses', 'every month': 'kada buwan',
    'Air-conditioned rooms': 'Kwartong may aircon', 'Wi-Fi': 'Wi-Fi',
    'Weekdays (Mon\u2013Thu)': 'Weekdays (Lun\u2013Huw)', 'Weekends (Fri\u2013Sun) & Holidays': 'Weekends (Biy\u2013Lin) at Holidays', 'Mon\u2013Fri': 'Lun\u2013Biy', 'Sat\u2013Sun': 'Sab\u2013Lin',
    'Payment QR code': 'QR code para sa bayad',
    'For example: Your guide to private pool resorts in Laiya, Batangas.': 'Halimbawa: Ang guide mo sa mga private pool resort sa Laiya, Batangas.',
    'Type one and press Add': 'Mag-type ng isa at pindutin ang Idagdag'
  };
  // Texts with numbers or names in them. {1} = the part as it is, {t1} = the part translated.
  var PAT = [
    [/^Welcome back, (.+)$/, 'Welcome back, {1}!'],
    [/^(.+) · Marketer page$/, '{1} · Marketer page'],
    [/^PIN, (\d) of 6 digits$/, 'PIN, {1} sa 6 na digit'],
    [/^This email has (\d+) accounts\. Which one\?$/, '{1} account ang naka-link sa email na ito. Alin dito?'],
    [/^Uploading photos \((\d+) of (\d+)\)\.\.\.$/, 'Ina-upload ang mga larawan ({1} sa {2})...'],
    [/^Could not open your page: (.+)$/, 'Hindi mabuksan ang page mo: {t1}'],
    [/^Could not save: (.+)$/, 'Hindi ma-save: {t1}'],
    [/^Could not send: (.+)$/, 'Hindi maipadala: {t1}'],
    [/^Could not sign in: (.+)$/, 'Hindi maka-sign in: {t1}'],
    [/^Could not remove it: (.+)$/, 'Hindi matanggal: {t1}'],
    [/^Could not turn it on: (.+)$/, 'Hindi ma-on: {t1}'],
    [/^Could not load the payment details: (.+)$/, 'Hindi ma-load ang payment details: {t1}'],
    [/^Your preview card could not be updated: (.+)$/, 'Hindi ma-update ang preview card mo: {t1}'],
    [/^Link saved: (.+)$/, 'Na-save ang link: {1}'],
    [/^Checking (.+)\.\.\.$/, 'Tsine-check ang {1}...'],
    [/^✓ (.+) is free\.$/, '✓ Available ang {1}.'],
    [/^(\S+) is free\.$/, 'Available ang {1}.'],
    [/^✗ (.+)$/, '✗ {t1}'],
    [/^(\d+) days? left$/, '{1} araw na lang'],
    [/^(.+) · last day today$/, '{1} · huling araw na ngayon'],
    [/^(.+) · (\d+) days? left$/, '{1} · {2} araw na lang'],
    [/^(\d+) of (\d+) resorts used$/, '{1} sa {2} resort ang gamit'],
    [/^· (\d+) of (\d+) resorts used$/, '· {1} sa {2} resort ang gamit'],
    [/^(\d+) \/ (\d+) photos used$/, '{1} / {2} larawan ang gamit'],
    [/^(\d+) of (\d+) · (\d+) photos?$/, '{1} sa {2} · {3} larawan'],
    [/^Pick as many as you like · (\d+) left$/, 'Pumili ng kahit ilan · {1} pa ang kasya'],
    [/^This resort already has (\d+) photos\. Remove one to add another\.$/, 'May {1} larawan na ang resort na ito. Magtanggal ng isa para makapagdagdag.'],
    [/^(\d+) photos? added\. Press Save resort to keep (?:it|them)\.\s*(.*)$/, '{1} larawan ang naidagdag. Pindutin ang I-save ang Resort para hindi mawala. {t2}'],
    [/^Only (\d+) more photos? fits? \((\d+) per resort\)\. The other (\d+) were not added\.$/, '{1} larawan na lang ang kasya ({2} bawat resort). Hindi naidagdag ang {3} pa.'],
    [/^"(.+)" could not be read as a picture\. Try a JPEG or PNG photo\.$/, 'Hindi mabasa bilang larawan ang "{1}". Sumubok ng JPEG o PNG.'],
    [/^"(.+)" could not be read as a picture\.$/, 'Hindi mabasa bilang larawan ang "{1}".'],
    [/^This photo could not be prepared \((.+)\)\.$/, 'Hindi maihanda ang larawang ito ({1}).'],
    [/^Delete "(.+)" and its (\d+) photos from your page\?$/, 'I-delete ang "{1}" at ang {2} larawan nito sa page mo?'],
    [/^Remove the section "(.+)" and its (\d+) photos\?$/, 'Tanggalin ang section na "{1}" at ang {2} larawan nito?'],
    [/^Remove photo (\d+)(.*)$/, 'Tanggalin ang larawan {1}{2}'],
    [/^Rate (\d+): enter the price\.$/, 'Rate {1}: ilagay ang presyo.'],
    [/^Rate (\d+): the highest price is lower than the lowest\.$/, 'Rate {1}: mas mababa ang pinakamataas na presyo kaysa sa pinakamababa.'],
    [/^Rate (\d+): the guest numbers are the wrong way round\.$/, 'Rate {1}: baliktad ang bilang ng guest.'],
    [/^Rate (\d+): type the days\.$/, 'Rate {1}: i-type ang mga araw.'],
    [/^Your (.*?)plan lets you show (\d+) resorts?\.$/, 'Puwede kang magpakita ng {2} resort sa {1}plan mo.'],
    [/^Your request for (\d+) more resorts? (?:is|are) waiting for approval\.$/, 'Naghihintay ng approval ang request mo na {1} pang resort.'],
    [/^Extra resorts cost (.+)\. Ask for more and the extra resorts are added after payment\.$/, '{1} ang bawat extra resort. Humingi ng dagdag at idadagdag ito pagkatapos magbayad.'],
    [/^Extra resorts cost (.+)\.$/, '{1} ang bawat extra resort.'],
    [/^You can show up to (\d+) resorts\.$/, 'Hanggang {1} resort lang ang puwede mong ipakita.'],
    [/^Login with (.+)$/, 'Mag-login gamit ang {t1}'],
    [/^Waiting for (.+)\.\.\.$/, 'Hinihintay ang {t1}...'],
    [/^Tap “Login with (.+)”, or enter your PIN\.$/, 'Pindutin ang “Mag-login gamit ang {t1}”, o i-type ang PIN mo.'],
    [/^This device’s key is missing\. Use your PIN, then turn (.+) on again\.$/, 'Nawawala ang key ng device na ito. Gamitin ang PIN mo, tapos i-on ulit ang {1}.'],
    [/^(.+) was canceled or did not match\. Try again, or enter your PIN\.$/, 'Na-cancel o hindi tugma ang {t1}. Subukan ulit, o i-type ang PIN mo.'],
    [/^On for this (.+)\. Your PIN still works\.$/, 'Naka-on sa {1} na ito. Gagana pa rin ang PIN mo.'],
    [/^Sign in with (.+)\?$/, 'Mag-sign in gamit ang {t1}?'],
    [/^Next time you open your Marketer page, (.+) comes up straight away instead of the PIN\. Your PIN still works\.$/, 'Sa susunod na buksan mo ang Marketer page mo, {t1} agad ang lalabas imbes na PIN. Gagana pa rin ang PIN mo.'],
    [/^Turn on (.+)$/, 'I-on ang {t1}'],
    [/^(.+) is on\. It comes up when you open your Marketer page\.$/, 'Naka-on na ang {t1}. Lalabas ito kapag binuksan mo ang Marketer page mo.'],
    [/^(.+) is off\.$/, 'Naka-off na ang {t1}.'],
    [/^This device could not turn it on \((.+)\)\.$/, 'Hindi ito ma-on ng device na ito ({1}).'],
    [/^Turn off (.+) on this device\? It will sign in with the PIN\.$/, 'I-off ang {1} sa device na ito? PIN na ang gagamitin sa pag-sign in.'],
    [/^Receipts are checked within (\d+) hours\. Your plan is extended as soon as it’s confirmed\.$/, 'Tsine-check ang resibo sa loob ng {1} oras. Ie-extend agad ang plan mo kapag na-confirm na.'],
    [/^It is checked within (\d+) hours\.?(.*)$/, 'Tsine-check ito sa loob ng {1} oras.{2}'],
    [/^Amount due: (.+)$/, 'Babayaran: {1}'],
    [/^You show (\d+) resorts?(.*)$/, 'May {1} resort kang naka-show{t2}'],
    [/^\. Add extra resorts or remove some later\.$/, '. Magdagdag ng extra resorts o magtanggal ng ilan mamaya.'],
    [/^1\. (.+)$/, '1. {t1}'], [/^2\. (.+)$/, '2. {t1}'], [/^3\. (.+)$/, '3. {t1}'],
    [/^Up to (.+)$/, 'Hanggang {1}'],
    [/^(.+) · Resorts$/, '{1} · Resorts'],
    [/^Resort Marketer · (\d+) resorts?$/, 'Resort Marketer · {1} resort'],
    [/^Public link changed to (.+)$/, 'Napalitan ang public link: {1}'],
    [/^(\d+) photos? · (\d+) sections?$/, '{1} larawan · {2} section'],
    [/^(\d+) photos?$/, '{1} larawan'],
    [/^(\d+) sections?$/, '{1} section'],
    [/^Move (.+) up$/, 'Iakyat ang {1}'],
    [/^Move (.+) down$/, 'Ibaba ang {1}'],
    [/^(.+) plan$/, '{1} plan'],
    [/^(.+) plan \((\d+) resorts?\)$/, '{1} plan ({2} resort)'],
    [/^of (\d+) used$/, 'sa {1} ang gamit'],
    [/^(\d+) of (\d+) resort slots used$/, '{1} sa {2} resort slot ang gamit'],
    [/^(\d+) slots? left on your plan\.$/, '{1} slot pa ang natitira sa plan mo.'],
    [/^Added (.+)$/, 'Idinagdag noong {1}'],
    [/^(\d+) resorts? included$/, 'kasama ang {1} resort'],
    [/^every (\d+) months$/, 'kada {1} buwan'],
    [/^(.+) each, (.+)$/, '{1} bawat isa, {t2}'],
    [/^you have (\d+) resorts?$/, 'may {1} resort ka'],
    [/^(\d+) extra resorts? × (.+)$/, '{1} extra resort × {2}'],
    [/^\+ ?(\d+) extra resorts?$/, '+{1} extra resort'],
    [/^Photo (\d+) of (\d+), cover\. Drag, or press the left and right arrows, to move it\.$/, 'Larawan {1} sa {2}, cover. I-drag, o pindutin ang kaliwa at kanang arrow para ilipat.'],
    [/^Photo (\d+) of (\d+)\. Drag, or press the left and right arrows, to move it\.$/, 'Larawan {1} sa {2}. I-drag, o pindutin ang kaliwa at kanang arrow para ilipat.'],
    [/^\+ (.+)$/, '+ {t1}']
  ];
  var WORDS = { 'your fingerprint': 'fingerprint mo', 'fingerprint login': 'fingerprint login', 'Fingerprint': 'Fingerprint', 'Face ID': 'Face ID', 'Touch ID': 'Touch ID', 'Biometrics': 'Biometrics', 'biometric login': 'biometric login' };

  function core(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function tx(s) {
    if (s == null) return s;
    s = String(s);
    var k = core(s);
    if (!k || !/[A-Za-z]/.test(k)) return s;
    var out = trOne(k);
    if (out === null && k.indexOf(' \u00b7 ') > 0) {      // 'Monthly plan · 20 days left · 3 of 10 resorts used': each part on its own
      var parts = k.split(' \u00b7 '), any = false;
      parts = parts.map(function (p) { var r = trOne(p); if (r !== null) { any = true; return r; } return p; });
      if (any) out = parts.join(' \u00b7 ');
    }
    if (out === null) return s;
    var lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s)[0];
    return lead + out + trail;
  }
  function trOne(k) {
    if (Object.prototype.hasOwnProperty.call(FIL, k)) return FIL[k];
    if (Object.prototype.hasOwnProperty.call(WORDS, k)) return WORDS[k];
    for (var i = 0; i < PAT.length; i++) {
      var m = PAT[i][0].exec(k);
      if (m) return PAT[i][1].replace(/\{(t?)(\d)\}/g, function (x, t, n) { var g = m[+n] || ''; if (!t) return g; var r = trOne(core(g)); return r === null ? g : r; });
    }
    return null;
  }

  /* ---------- the page ---------- */
  var L = 'en', ORIG = new WeakMap(), ATTRS = ['placeholder', 'aria-label', 'title', 'alt'], OBS = null;
  var SKIP = 'script,style,textarea,noscript,[translate="no"]';
  function skip(el) { return !el || (el.closest && el.closest(SKIP)); }
  function doText(n) {
    if (skip(n.parentElement)) return;
    var cur = n.nodeValue, rec = ORIG.get(n);
    if (rec && cur === rec.out) { if (L !== 'fil') { n.nodeValue = rec.en; ORIG.delete(n); } return; }
    if (L !== 'fil') { if (rec) ORIG.delete(n); return; }
    var out = tx(cur);
    if (out !== cur) { ORIG.set(n, { en: cur, out: out }); n.nodeValue = out; } else if (rec) ORIG.delete(n);
  }
  function doAttrs(el) {
    if (skip(el)) return;
    var map = ORIG.get(el) || null;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var cur = el.getAttribute(a), rec = map && map[a];
      if (rec && cur === rec.out) { if (L !== 'fil') { el.setAttribute(a, rec.en); delete map[a]; } return; }
      if (L !== 'fil') { if (rec) delete map[a]; return; }
      var out = tx(cur);
      if (out !== cur) { map = map || {}; map[a] = { en: cur, out: out }; ORIG.set(el, map); el.setAttribute(a, out); }
      else if (rec) delete map[a];
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skip(root)) return; doAttrs(root); }
    var w = document.createTreeWalker(root, 5, null), n;      // elements + text
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  var TITLE0 = null;
  function all() {
    walk(document.body);
    if (TITLE0 === null) TITLE0 = document.title;
    document.title = L === 'fil' ? tx(TITLE0) : TITLE0;
    document.documentElement.lang = L === 'fil' ? 'fil' : 'en';
    document.documentElement.classList.toggle('lang-fil', L === 'fil');
    sync();
  }
  function watch() {
    if (OBS || !window.MutationObserver) return;
    OBS = new MutationObserver(function (list) {
      if (L !== 'fil') return;
      list.forEach(function (m) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else for (var i = 0; i < m.addedNodes.length; i++) walk(m.addedNodes[i]);
      });
    });
    OBS.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  ['confirm', 'alert', 'prompt'].forEach(function (f) {
    var orig = window[f]; if (!orig) return;
    window[f] = function (m) { var a = [].slice.call(arguments); if (L === 'fil') a[0] = tx(m); return orig.apply(window, a); };
  });

  /* ---------- the switches ---------- */
  function sync() {
    var els = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < els.length; i++) {
      var on = els[i].getAttribute('data-lang') === L;
      els[i].setAttribute('aria-checked', on ? 'true' : 'false');
      els[i].classList.toggle('on', on);
      els[i].tabIndex = on ? 0 : -1;
    }
  }
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && (v.l === 'en' || v.l === 'fil')) return { l: v.l, t: Number(v.t) || 0 }; } catch (e) {} return null; }
  function guess() { var ls = (navigator.languages || [navigator.language || '']).join(',').toLowerCase(); return /(^|,)(fil|tl)\b/.test(ls) ? 'fil' : 'en'; }
  function set(l, t, user) {
    if (l !== 'en' && l !== 'fil') return;
    var changed = l !== L; L = l;
    if (t !== undefined) { try { localStorage.setItem(KEY, JSON.stringify({ l: l, t: t || Date.now() })); } catch (e) {} }
    if (changed || user) all();
    if (user) { try { dispatchEvent(new CustomEvent('mk-lang', { detail: { l: l, t: t } })); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (!b) return;
    e.preventDefault();
    set(b.getAttribute('data-lang'), Date.now(), true);
  });
  document.addEventListener('keydown', function (e) {      // arrow keys move inside a language radio group
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (!b) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      var g = b.parentElement.querySelectorAll('[data-lang]'), l = b.getAttribute('data-lang') === 'en' ? 'fil' : 'en';
      set(l, Date.now(), true);
      for (var i = 0; i < g.length; i++) if (g[i].getAttribute('data-lang') === l) g[i].focus();
    } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); set(b.getAttribute('data-lang'), Date.now(), true); }
  });

  var start = read();
  L = start ? start.l : guess();
  function boot() { all(); watch(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.MKL = {
    lang: function () { return L; },
    saved: function () { return read(); },      // {l, t} or null (never chosen on this device)
    set: set,
    t: tx,
    refresh: all
  };
})();
