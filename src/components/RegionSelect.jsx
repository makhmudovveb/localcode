import { useState } from "react"
import { REGIONS } from "../data/regions.js"
import { useApp } from "../state.jsx"

export function RegionSelect() {
  const { chooseRegion } = useApp()
  const [country, setCountry] = useState(null)
  const picked = REGIONS.find((item) => item.country === country)

  return (
    <div className="flex h-full flex-col overflow-y-auto px-5 pt-8 pb-6">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full border border-terra/40 bg-card font-serif text-terra">
          LC
        </div>
        <div>
          <p className="font-serif text-2xl leading-none text-ink">LocalCode</p>
          <p className="mt-1 text-sm text-muted">Неписаные правила от местных</p>
        </div>
      </div>

      <h1 className="mt-8 font-serif text-[2rem] leading-[1.15] font-medium tracking-tight text-ink">
        Что значит жест, которого нет в путеводителе
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        Это не гид по достопримечательностям. Спутник объясняет, как здесь зовут в гости,
        говорят о деньгах и держатся со старшими. В демо — два города с разным укладом.
      </p>

      {!picked ? (
        <div className="mt-6 space-y-3">
          {REGIONS.map((item) => (
            <button
              key={item.country}
              type="button"
              onClick={() => setCountry(item.country)}
              className="w-full rounded-3xl border border-line bg-card px-4 py-4 text-left shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-2xl text-ink">{item.country}</p>
                  <p className="mt-1 text-sm leading-snug text-muted">{item.summary}</p>
                </div>
                <span className="rounded-full bg-paper px-2 py-1 text-xs font-semibold tracking-wide text-terra">
                  {item.mark}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-sage">
                {item.cities.map((city) => city.name).join(" · ")}
              </p>
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => setCountry(null)}
            className="text-sm font-semibold text-terra"
          >
            ← К странам
          </button>
          <p className="mt-4 font-serif text-2xl text-ink">{picked.country}</p>
          <p className="mt-1 text-sm text-muted">Выберите город. Ответы не смешаются с другим.</p>
          <div className="mt-4 space-y-3">
            {picked.cities.map((city) => (
              <button
                key={city.name}
                type="button"
                onClick={() => chooseRegion({ country: picked.country, city: city.name })}
                className="w-full rounded-3xl border border-line bg-card px-4 py-4 text-left"
              >
                <p className="font-serif text-xl text-ink">{city.name}</p>
                <p className="mt-1 text-sm text-muted">{city.hint}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-auto pt-8 text-xs leading-relaxed text-muted">
        Тексты и числа — учебный макет, не живой опрос. В настоящем продукте их записывают
        местные, а модель не заполняет пробелы от себя.
      </p>
    </div>
  )
}
