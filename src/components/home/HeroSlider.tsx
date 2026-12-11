"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sliderSlice } from "@/store/slices/catalogSlices";

export default function HeroSlider() {
  const dispatch = useAppDispatch();
  const sliders = useAppSelector((state) => state.sliders.items);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    dispatch(sliderSlice.fetchAll(undefined));
  }, [dispatch]);

  useEffect(() => {
    if (sliders.length < 2) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % sliders.length), 5000);
    return () => clearInterval(timer);
  }, [sliders.length]);

  if (sliders.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 px-6 text-center text-white md:h-80">
        <div>
          <h1 className="text-3xl font-extrabold md:text-4xl">Hungry? We have you covered</h1>
          <p className="mt-2 text-brand-100">Fresh meals from local kitchens, at your door.</p>
        </div>
      </div>
    );
  }

  const current = sliders[index % sliders.length];

  return (
    <div className="relative h-64 overflow-hidden rounded-2xl md:h-80">
      {sliders.map((slide, i) => (
        <img
          key={slide._id}
          src={slide.imageUrl}
          alt={slide.title}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center px-8 text-white md:px-14">
        <h2 className="max-w-lg text-3xl font-extrabold md:text-4xl">{current.title}</h2>
        {current.subtitle && <p className="mt-2 max-w-md text-stone-100">{current.subtitle}</p>}
        <Link href={current.link || "/menu"} className="mt-5 w-fit rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold hover:bg-brand-600">
          Order now
        </Link>
      </div>
      {sliders.length > 1 && (
        <>
          <button
            onClick={() => setIndex((index - 1 + sliders.length) % sliders.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
          >
            <IoChevronBack />
          </button>
          <button
            onClick={() => setIndex((index + 1) % sliders.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
          >
            <IoChevronForward />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {sliders.map((slide, i) => (
              <button
                key={slide._id}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-2 bg-white/60"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
