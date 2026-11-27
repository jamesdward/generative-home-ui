"use client"

/* eslint-disable @next/next/no-img-element -- placeholder remote photos; a local library integration replaces these */

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel"
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "lucide-react"
import { PanelShell } from "../canvas/PanelShell"
import type { ModuleProps } from "./types"
import { useHousehold } from "@/lib/household/store"

export function PhotosModule({ panel, index, fullscreen }: ModuleProps<"photos">) {
  const h = useHousehold()
  const album = h.albums.find((a) => a.id === (panel.album ?? "summer")) ?? h.albums[0]

  const carousel = (
    <div className="photos">
      <Carousel aria-label="Photos" loop defaultPlaying interval={(panel.interval ?? 10) * 1000}>
        <CarouselViewport>
          <CarouselContent>
            {album.photos.map((p, i) => (
              <CarouselItem key={p.id}>
                <img src={p.src} alt={p.caption} loading={i < 2 ? "eager" : "lazy"} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <div className="photos__caption">
          <div className="photos__caption-meta">Photos</div>
          <div className="photos__caption-title">{album.name}</div>
        </div>
        <div className="photos__controls">
          <CarouselPrevious aria-label="Previous photo">
            <ChevronLeftIcon aria-hidden="true" />
          </CarouselPrevious>
          <CarouselPlayToggle aria-label="Slideshow">
            <PauseIcon data-show="playing" aria-hidden="true" />
            <PlayIcon data-show="stopped" aria-hidden="true" />
          </CarouselPlayToggle>
          <CarouselNext aria-label="Next photo">
            <ChevronRightIcon aria-hidden="true" />
          </CarouselNext>
        </div>
      </Carousel>
    </div>
  )

  if (fullscreen) return carousel
  return (
    <PanelShell index={index} emphasis={panel.emphasis} eyebrow="Photos" title={panel.title ?? album.name}>
      {carousel}
    </PanelShell>
  )
}
