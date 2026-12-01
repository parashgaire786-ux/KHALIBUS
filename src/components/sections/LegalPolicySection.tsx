import { useState } from 'react';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export type LegalTab = 'privacy' | 'terms';

export function LegalPolicySection({
  initialTab = 'privacy',
  onBack,
}: {
  initialTab?: LegalTab;
  onBack: () => void;
}) {
  const { language, t } = useLanguage();
  const [tab, setTab] = useState<LegalTab>(initialTab);

  const isNe = language === 'ne';

  return (
    <section className="bg-slate-50 min-h-[75vh] py-10 px-4 sm:px-6 border-b border-slate-200">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.nav.backToSearch}</span>
        </button>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 sm:px-8 py-6 bg-gradient-to-br from-red-700 via-red-700 to-red-900 text-white space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-100">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>KHĀLI BUS Nepal · Play Store &amp; App Store Compliance</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {tab === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
            </h1>
            <p className="text-sm text-red-100 leading-relaxed max-w-2xl">
              {t.legal.subtitle}
            </p>
          </div>

          <div className="px-6 sm:px-8 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('privacy')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                tab === 'privacy'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.legal.privacyTitle}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('terms')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                tab === 'terms'
                  ? 'bg-red-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>{t.legal.termsTitle}</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
            {tab === 'privacy' ? (
              <>
                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '१. संकलन गरिने विवरणहरू' : '1. Information We Collect'}
                  </h2>
                  <p>
                    {isNe
                      ? 'यात्रु र चालक दुवैको सुरक्षाका लागि KHĀLI BUS ले तपाईंको नाम, जन्म मिति, प्रमाणीकरण गरिएको मोबाइल नम्बर (OTP), ठेगाना (प्रदेश, जिल्ला, नगरपालिका, वडा, टोल), आपत्कालीन सम्पर्क, प्रोफाइल फोटो र चालकका लागि सवारी चालक अनुमतिपत्र तथा नम्बर प्लेट विवरण मात्र संकलन गर्दछ।'
                      : 'To keep both passengers and drivers safe across Nepal, KHĀLI BUS collects only your full name, date of birth, OTP-verified Nepal mobile number, Nepal residential address (province, district, municipality, ward, tole), emergency contact, profile portrait, and—for drivers—driving licence and vehicle registration details.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '२. विवरणको प्रयोग र गोपनीयता' : '2. How We Use & Protect Data'}
                  </h2>
                  <p>
                    {isNe
                      ? 'तपाईंको मोबाइल नम्बर र आपत्कालीन सम्पर्क सार्वजनिक रूपमा खोज पृष्ठमा देखाइँदैन। प्रमाणित बुकिङ समन्वय, चालक-यात्रु म्यासेजिङ, सुरक्षा/SOS उजुरी जाँच र एडमिन प्रमाणीकरणका लागि मात्र सुरक्षित Firebase/Firestore नियमभित्र रही प्रयोग गरिन्छ।'
                      : 'Your personal mobile number and emergency contact are never exposed publicly on search pages. Data is used strictly for verified ride matching, in-app pickup coordination, driver/vehicle verification, and SOS safety review under strict access controls.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '३. खाता र डेटा मेटाउने अधिकार (Account Deletion)' : '3. Your Right to Delete Your Account & Data'}
                  </h2>
                  <p>
                    {isNe
                      ? 'तपाईंले जुनसुकै बेला प्रोफाइल मेनु → सेटिङ (मेरो विवरण) को तल रहेको "खाता मेटाउनुहोस्" बटनबाट आफ्नो प्रोफाइल, चालक लाइसेन्स र खाता स्थायी रूपमा मेटाउन सक्नुहुन्छ।'
                      : 'You can permanently delete your KHĀLI BUS account, profile photo, passenger preferences, and driver licence record at any time directly inside Account Settings → My Details → Delete Account.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '४. भुक्तानी नीति (No Unauthorized Wallet)' : '4. Payment & Wallet Policy'}
                  </h2>
                  <p>
                    {isNe
                      ? 'KHĀLI BUS ले कुनै अनधिकृत वालेट वा रकम होल्ड राख्दैन। यात्रु र चालकबीच प्रत्यक्ष नगद वा स्वीकृत नेपाली प्रदायक (eSewa, Khalti, ConnectIPS) मार्फत मात्र कारोबार हुन्छ।'
                      : 'KHĀLI BUS never operates an unauthorized wallet or stored-value escrow. Cost sharing takes place directly in cash or through approved Nepal payment providers (eSewa, Khalti, ConnectIPS).'}
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '१. साना सवारी लागत-साझेदारी नियम' : '1. Small Vehicle Cost-Sharing Eligibility'}
                  </h2>
                  <p>
                    {isNe
                      ? 'KHĀLI BUS साना सवारी साधन (कार, जिप, भ्यान, मोटरसाइकल/स्कुटर) का खाली सिट साझा गर्ने प्लेटफर्म हो। ठूला बस, भारी ट्रक वा भारी व्यावसायिक ढुवानी साधन यहाँ दर्ता गर्न पाइँदैन।'
                      : 'KHĀLI BUS is dedicated to sharing empty seats on eligible small passenger vehicles (cars, SUVs, vans, two-wheelers) along intercity and return journeys across Nepal. Large buses and heavy commercial trucks are excluded.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '२. चालक र सवारी कागजात दायित्व' : '2. Driver & Vehicle Verification Responsibilities'}
                  </h2>
                  <p>
                    {isNe
                      ? 'चालकले वैध नेपाली सवारी चालक अनुमतिपत्र, स्पष्ट नम्बर प्लेट देखिने सवारी फोटो र म्याद ननाघेको ब्लुबुक/बीमा विवरण पेश गर्नुपर्दछ। झूटा कागजात पेश गरेमा खाता निलम्बन गरिनेछ।'
                      : 'Drivers must submit a valid driving licence, accurate expiry dates, clear number-plate vehicle photos, and valid registration/insurance references. Submitting false documents leads to immediate suspension.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {isNe ? '३. बुकिङ, रद्द र सुरक्षा आचरण' : '3. Bookings, Cancellations & Conduct'}
                  </h2>
                  <p>
                    {isNe
                      ? 'यात्रु र चालक दुवैले समयमै पिकअप समन्वय गर्नुपर्दछ। बुकिङ पुष्टि नगरी कसैलाई अग्रिम नगद नपठाउनुहोस्। यात्रामा कुनै समस्या वा सुरक्षा जोखिम आएमा तुरुन्त "सुरक्षा र SOS" बाट रिपोर्ट गर्नुहोस्।'
                      : 'Both drivers and passengers agree to honor confirmed seats, arrive on time at the agreed chowk/stop, keep coordination inside the app, never demand unauthorized advance transfers, and report emergencies via Safety & SOS.'}
                  </p>
                </div>
              </>
            )}

            <p className="text-xs text-slate-500 pt-4 border-t border-slate-200">
              {t.legal.effectiveNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
