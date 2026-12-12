'use client'

import { useEffect, useState } from 'react'

export interface HeatmapData {
  cells: Array<number | null>
  total: number
  live: boolean
}

interface ContributionItem {
  date: string
  count: number
  level: number
}

interface ContributionApiResponse {
  total?: {
    lastYear?: number
    [key: string]: number | undefined
  }
  contributions?: ContributionItem[]
}

/** Empty year, shown until the live data arrives or when GitHub cannot be reached */
const EMPTY_HEATMAP: HeatmapData = {
  cells: Array.from({ length: 53 * 7 }, () => 0),
  total: 0,
  live: false
}

/** Live GitHub contributions for the last year (public API, no auth required) */
export function useGithubHeatmap(user: string): HeatmapData {
  const [heatmap, setHeatmap] = useState<HeatmapData>(EMPTY_HEATMAP)

  useEffect(() => {
    let cancelled = false

    fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch github activity')
        return res.json() as Promise<ContributionApiResponse>
      })
      .then((data) => {
        const contribs = data.contributions ?? []
        if (cancelled || contribs.length === 0) return

        // Pad with nulls so the first column starts on the correct day of week
        const firstDow = new Date(contribs[0]!.date).getDay()
        const emptyPadding: Array<number | null> = Array.from({ length: firstDow }, () => null)
        const levels: Array<number | null> = contribs.map((c) => c.level)
        const cells: Array<number | null> = [...emptyPadding, ...levels]

        const total = data.total?.lastYear ?? contribs.reduce((a, c) => a + c.count, 0)

        setHeatmap({ cells, total, live: true })
      })
      .catch(() => {
        // Keep the empty graph on network error or rate limit
      })

    return () => {
      cancelled = true
    }
  }, [user])

  return heatmap
}
