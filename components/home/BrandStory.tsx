import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { FadeIn } from "@/components/client";
import { PlantDraw, Rise } from "@/components/home/RootedMotion";
import { WhatsAppIcon } from "@/components/SiteChrome";
import { SITE, waLink } from "@/lib/site";

/**
 * "Rooted" brand section. One full-width section split by a horizontal line:
 * cream above (ground), forest green below (soil). A plant stands on the line,
 * its shoot in the cream half and its roots in the green half. The text and
 * plant fade and grow into view (see RootedMotion.tsx).
 */

function ShootArt() {
  return (
    <svg viewBox="0 0 460 540" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block h-auto w-full">
      <path d="M231 456C225 427 189 413 158 417C172 445 204 467 231 456ZM257 386C301 410 355 377 380 331C329 319 268 337 257 386ZM227 289C221 231 154 204 93 212C116 269 174 313 227 289ZM248 217C296 233 342 189 357 138C303 136 247 166 248 217ZM217 136C223 97 183 68 142 63C148 104 178 143 217 136ZM226 94C252 93 267 64 267 37C241 45 218 69 226 94Z" fill="#c3ccb2" />
      <path d="M246 466C273 477 305 455 319 427C288 423 252 437 246 466ZM230 376C219 327 158 309 107 321C132 367 186 400 230 376ZM257 299C311 323 369 279 392 222C331 214 264 241 257 299ZM222 207C222 156 166 126 113 128C128 179 173 223 222 207ZM235 146C274 153 305 114 310 73C269 78 229 107 235 146ZM216 84C223 59 200 35 174 27C174 54 189 83 216 84ZM218 56C231 43 228 17 218 0C207 17 205 43 218 56ZM220 58C233 55 240 38 239 23C226 30 215 45 220 58ZM216 58C221 45 210 30 197 23C196 38 203 55 216 58Z" fill="#3b4a2f" />
      <path d="M239 460L168 422M213 446L206 432M213 446L198 448M198 438L192 424M198 438L183 441M185 431L178 418M185 431L170 432M243 392L364 338M287 372L313 378M287 372L300 350M312 361L338 368M312 361L324 338M334 352L359 356M334 352L347 330M242 298L111 222M194 270L183 243M194 270L164 274M168 255L157 226M168 255L137 260M144 241L131 215M144 241L115 244M235 226L342 148M274 198L301 198M274 198L282 172M296 182L323 184M296 182L303 155M316 168L341 167M316 168L324 144M226 144L152 73M199 118L196 98M199 118L179 116M184 104L182 83M184 104L163 102M171 91L167 71M171 91L151 88M221 100L261 44M236 80L249 76M236 80L236 66M244 68L257 65M244 68L243 54M251 58L264 54M251 58L252 45" stroke="#3b4a2f" strokeWidth="1.2" />
      <path d="M238 470L310 432M264 456L280 458M264 456L271 442M279 448L295 451M279 448L286 434M292 441L307 442M292 441L299 428M244 382L123 328M200 362L187 340M200 362L174 368M175 351L163 328M175 351L149 358M153 342L140 320M153 342L128 346M243 308L374 232M290 280L320 284M290 280L302 253M317 265L348 270M317 265L328 236M341 251L370 254M341 251L353 225M234 216L128 138M195 188L188 162M195 188L169 188M174 172L167 145M174 172L146 174M154 158L146 134M154 158L129 157M227 154L300 83M254 128L274 126M254 128L257 108M269 114L290 112M269 114L271 93M282 101L301 98M282 101L286 81M220 90L180 34M205 70L206 56M205 70L193 66M197 58L198 44M197 58L184 55M190 48L189 35M190 48L178 44M218 62L218 7M218 42L223 33M218 42L213 33M218 31L224 22M218 31L212 22M218 21L223 12M218 21L213 12M218 62L236 28M225 50L231 46M225 50L224 42M228 43L235 39M228 43L227 35M232 36L238 33M232 36L231 29M218 62L200 28M211 50L212 42M211 50L205 46M208 43L209 35M208 43L201 39M204 36L205 29M204 36L198 33" stroke="#a9b597" strokeWidth="1.2" />
      <path d="M230 540 L235 500 L239 460 L242 420 L244 380 L244 340 L242 300 L239 260 L235 220 L230 180 L225 140 L221 100 L218 62" stroke="#3b4a2f" strokeWidth="5" />
    </svg>
  );
}

function RootsArt() {
  return (
    <svg viewBox="0 0 460 380" fill="none" stroke="#c9d2bb" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block h-auto w-full">
      <path d="M230 0Q230 23 230 34Q230 45 232 57Q233 68 235 79Q237 90 238 101Q238 113 240 124Q242 135 242 147Q243 158 243 169Q243 181 244 192Q244 203 243 214Q242 226 241 237Q239 248 237 259Q234 270 231 281Q228 292 223 303Q219 313 216 324L212 335" strokeWidth="3.5" />
      <path d="M230 45Q211 58 202 65Q192 71 183 78Q174 85 164 91Q155 97 145 103Q135 109 126 116L117 123M233 68Q253 81 263 87Q273 93 281 102Q290 110 296 120Q303 129 309 139Q316 149 321 160L326 170M237 90Q221 110 214 120Q208 131 202 142Q197 154 193 166Q190 178 186 190Q183 202 180 214L177 226M238 113Q254 134 261 145Q267 156 272 168Q277 180 283 192Q289 203 295 215L301 226M242 135Q226 153 220 163Q214 173 208 183Q202 193 195 203Q188 212 182 223L176 233M243 158Q264 175 273 185Q282 196 291 205Q300 215 308 226L316 237M243 181Q224 198 216 209Q209 220 200 230Q192 240 186 251L179 263M244 203Q262 219 271 227Q280 236 287 245Q294 255 300 265L307 275M242 226Q222 243 214 254Q206 265 197 275Q189 285 179 294L170 304M239 248Q253 268 260 278Q268 287 274 298Q281 308 287 318Q294 328 301 339L307 349M234 270Q211 281 200 288Q189 295 178 303Q168 310 158 318L147 326M228 292Q238 312 242 322Q247 332 252 342Q257 352 260 363L264 373M219 313Q196 318 185 322Q174 326 162 330Q151 334 140 339L130 345M230 6Q248 19 256 27Q264 34 273 41Q281 48 291 54Q300 60 310 66Q319 72 328 78Q338 84 347 90Q356 97 364 105Q372 113 379 121L385 130M230 6Q211 18 203 25Q194 33 186 40Q177 47 170 55Q162 63 155 71Q148 80 141 89Q134 98 127 106Q120 115 114 124Q108 133 101 142L94 151M230 6Q245 23 254 31Q262 39 271 46Q279 54 288 61Q297 68 306 76Q314 84 322 92Q331 100 338 109Q346 117 354 125Q363 133 369 142Q376 152 382 161L389 171M230 6Q215 23 209 33Q203 43 196 52Q189 61 182 70Q175 80 169 89Q163 99 158 109Q152 120 149 131Q145 141 141 152Q137 163 134 174Q130 185 128 196L125 207" strokeWidth="2" />
      <path d="M192 71Q180 67 173 66Q166 66 159 66Q153 65 146 67L139 68M155 97Q144 95 138 94Q132 92 127 91Q121 90 115 90L110 89M273 93Q274 108 275 115Q275 123 276 130Q276 137 277 145L278 152M303 129Q300 140 299 146Q298 152 298 157Q298 163 297 169L296 174M208 131Q191 136 183 140Q175 143 167 148Q159 152 152 155L144 159M190 178Q193 190 195 196Q197 202 199 208Q201 214 203 219L206 225M267 156Q278 158 283 159Q289 159 294 160Q299 161 304 163L309 165M289 203Q284 213 282 217Q280 222 278 227Q277 232 275 237L272 241M214 173Q203 179 198 182Q193 185 188 188Q183 192 178 196L174 200M188 212Q179 213 175 214Q171 214 166 214Q162 214 158 215L154 216M282 196Q282 204 281 209Q281 213 281 218Q280 222 280 226L280 231M209 220Q198 221 193 222Q188 224 183 226Q179 229 174 231L169 233M280 236Q280 243 281 247Q282 251 282 255Q282 259 282 263L282 267M206 265Q195 267 190 267Q184 268 179 269Q173 271 168 273L163 275M268 287Q281 287 288 288Q295 289 301 291Q307 294 314 296L320 299M294 328Q291 336 289 340Q287 344 284 347Q282 351 279 354L277 358M189 295Q181 296 177 296Q172 296 168 296Q164 297 160 298L156 298M247 332Q255 335 259 337Q263 338 266 340Q270 342 274 344L277 346M174 326Q166 323 162 322Q157 321 153 321Q149 322 144 322L140 321M264 34Q284 32 294 33Q304 33 314 36Q323 39 333 43L342 46M300 60Q302 77 303 85Q303 94 303 102Q304 111 304 119L303 128M338 84Q352 79 359 78Q366 77 373 76Q381 75 388 76L395 76M372 113Q370 126 370 133Q369 139 370 146Q371 153 372 160L373 166M194 33Q195 56 193 68Q192 80 191 91Q191 103 190 115L188 127M162 63Q169 82 173 91Q177 100 180 110Q183 119 185 129L186 139M134 98Q139 115 141 124Q143 132 144 141Q144 150 145 159L145 168M108 133Q116 150 118 158Q121 167 124 175Q128 184 129 193L131 201M262 39Q285 37 296 39Q307 40 319 42Q330 43 340 47L351 50M297 68Q322 63 334 64Q347 64 359 67Q371 70 383 74L395 78M331 100Q352 101 363 102Q373 103 384 105Q394 107 404 111L414 115M363 133Q380 135 388 138Q396 141 405 144Q413 147 421 151L428 155M203 43Q180 51 168 54Q156 57 145 61Q133 64 122 69L111 74M175 80Q174 99 174 108Q174 117 172 127Q171 136 168 145L166 154M152 120Q156 139 156 149Q156 158 157 168Q157 178 158 187L159 197M137 163Q147 180 152 189Q158 197 164 205Q170 213 176 222L181 230" strokeWidth="1.2" />
    </svg>
  );
}

/** Shared link style for the green panel: 44px touch target, 1px underline, visible focus ring. */
const GREEN_LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-sm text-[17px] font-medium text-[#f6f1e7] underline decoration-[#8a9a7b] decoration-1 underline-offset-4 transition-colors hover:text-[#ead9a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ead9a8]";

export default function BrandStory() {
  return (
    <section aria-labelledby="brand" className="relative overflow-hidden">
      {/* Cream half: ground */}
      <div className="bg-[#f6f1e7] px-[clamp(20px,5.6vw,80px)] pb-[400px] pt-[clamp(64px,8.3vw,120px)] min-[1060px]:pb-[clamp(64px,7vw,100px)]">
        <div className="mx-auto max-w-[1280px]">
          <div className="flex max-w-[660px] flex-col gap-5">
            <Rise>
              <p className="text-[14px] font-semibold uppercase tracking-[0.13em] text-[#3b4a2f]">Our promise</p>
            </Rise>
            <Rise delay={0.1}>
              <h2
                id="brand"
                className="font-display text-[clamp(44px,5.3vw,76px)] font-medium leading-[1.06] tracking-[-0.01em] text-[#3b4a2f]"
              >
                Rooted in honesty,
                <br />
                grown with care.
              </h2>
            </Rise>
            <Rise delay={0.2}>
              <p className="max-w-[590px] text-[18px] leading-[1.65] text-[#62655a]">
                Sri Maharshi Organics helps people live better, healthier lives by providing 100% certified, authentic organic food. We refuse
                synthetic inputs, chemical pesticides and artificial preservatives, and we answer every question about where our products come
                from.
              </p>
            </Rise>
            <Rise delay={0.3}>
              <p className="font-display text-[clamp(26px,2.2vw,32px)] font-medium italic text-[#86592f]">Food the way the sages ate it.</p>
            </Rise>
          </div>
        </div>
      </div>

      {/* The plant stands on the line: shoot above (bottom: 0), roots below (top: 0) */}
      <div className="relative mx-auto h-0 max-w-[1280px]" aria-hidden="true">
        <PlantDraw
          part="shoot"
          className="absolute bottom-0 left-1/2 -ml-[150px] w-[300px] min-[1060px]:ml-0 min-[1060px]:left-auto min-[1060px]:right-5 min-[1060px]:w-[460px]"
        >
          <ShootArt />
        </PlantDraw>
        <PlantDraw
          part="roots"
          className="absolute left-1/2 top-0 -ml-[150px] w-[300px] min-[1060px]:ml-0 min-[1060px]:left-auto min-[1060px]:right-5 min-[1060px]:w-[460px]"
        >
          <RootsArt />
        </PlantDraw>
      </div>

      {/* Green half: soil */}
      <div className="bg-[#3b4a2f] px-[clamp(20px,5.6vw,80px)] pb-[clamp(64px,7.6vw,110px)] pt-[290px] min-[1060px]:pt-[clamp(56px,6vw,88px)]">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid max-w-[740px] gap-10 sm:grid-cols-2 sm:gap-14">
            <Rise>
              <p className="text-[14px] font-semibold uppercase tracking-[0.13em] text-[#ead9a8]">Visit us</p>
              <h3 className="mt-4 font-display text-[clamp(30px,2.8vw,40px)] font-medium leading-[1.1] text-[#f6f1e7]">
                Maharshi Organics,
                <br />
                Rajajinagar
              </h3>
              <address className="mt-5 text-[17px] not-italic leading-[1.8] text-[#d5dac9]">
                {SITE.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </Rise>

            <Rise delay={0.15} className="flex flex-col gap-4 sm:self-end">
              <a
                href={SITE.phoneHref}
                className="inline-flex min-h-11 items-center whitespace-nowrap font-display text-[clamp(32px,2.8vw,40px)] font-medium text-[#f6f1e7] [font-variant-numeric:lining-nums] transition-colors hover:text-[#ead9a8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ead9a8]"
              >
                {SITE.phoneDisplay}
              </a>
              <a href={SITE.mapsLink} target="_blank" rel="noopener noreferrer" className={GREEN_LINK}>
                <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Get directions
              </a>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className={GREEN_LINK}>
                <WhatsAppIcon className="h-4 w-4" />
                Message us on WhatsApp
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </a>
            </Rise>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Previous design, kept in the file but no longer rendered. */
function LegacyBrandStory() {
  return (
    <section className="container-x section" aria-labelledby="brand">
      <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        <FadeIn className="rounded-3xl border border-line bg-canvas p-6 sm:p-8 md:p-14">
          <p className="eyebrow">Brand credibility</p>
          <h2 id="brand" className="display-lg mt-4">Rooted in honesty, grown with care.</h2>
          <p className="mt-6 max-w-xl leading-relaxed text-ink/60">
            Sri Maharshi Organics helps people live better, healthier lives by providing 100% certified, authentic organic food. We refuse synthetic inputs, chemical pesticides and artificial preservatives, and we answer every question about where our products come from.
          </p>
          <blockquote className="font-display mt-8 border-l-2 border-clay pl-5 text-xl sm:mt-10 sm:pl-6 sm:text-2xl italic leading-snug text-accent">
            Food the way the sages ate it.
          </blockquote>
        </FadeIn>

        <FadeIn delay={0.1} className="flex flex-col justify-between rounded-3xl bg-accent p-8 text-white sm:p-8 md:p-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-glow">Visit us</p>
            <p className="font-display mt-4 text-2xl leading-tight sm:text-3xl">Maharshi Organics, Rajajinagar</p>
            <address className="mt-5 space-y-1 text-sm not-italic leading-relaxed text-white/75">
              {SITE.addressLines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </address>
          </div>

          <div className="mt-8 space-y-4 sm:mt-10 sm:space-y-3">
            <a href={SITE.phoneHref} className="flex items-center gap-3 text-base font-bold text-white transition-colors hover:text-glow">
              <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              {SITE.phoneDisplay}
            </a>
            <a href={SITE.mapsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              Get directions
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm font-bold text-white/85 transition-colors hover:text-white">
              Message us on WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
