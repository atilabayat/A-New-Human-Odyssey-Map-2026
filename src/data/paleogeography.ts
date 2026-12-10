import type { FeatureCollection, Polygon } from 'geojson';

export interface PaleoShelfFeatureProperties {
  id: string;
  name: string;
  emergenceThresholdM: number; // sea level in meters below which shelf emerges (e.g. -40)
}

export interface IceSheetFeatureProperties {
  id: string;
  name: string;
  minIceVolumePct: number; // ice volume percentage above which sheet becomes prominent
}

/**
 * Simplified, geographically anchored Pleistocene continental shelf polygons
 * showing major land bridges exposed during glacial lowstands (-40m to -122m).
 */
export const PALEO_SHELVES: FeatureCollection<Polygon, PaleoShelfFeatureProperties> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { id: 'sahul', name: 'Sahul Shelf', emergenceThresholdM: -50 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [129.0, -10.0],
          [135.0, -8.5],
          [143.5, -8.2],
          [146.5, -10.5],
          [143.5, -14.5],
          [138.0, -15.5],
          [131.5, -13.5],
          [125.0, -14.5],
          [122.0, -16.5],
          [124.5, -11.5],
          [129.0, -10.0],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'tasmania_bridge', name: 'Bassian Plain', emergenceThresholdM: -55 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [143.0, -38.5],
          [148.5, -38.0],
          [148.5, -42.0],
          [144.0, -42.0],
          [143.0, -38.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'sundaland', name: 'Sundaland', emergenceThresholdM: -42 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [98.0, 6.0],
          [103.5, 11.5],
          [108.5, 9.5],
          [116.5, 6.5],
          [118.5, 1.0],
          [116.5, -4.5],
          [114.5, -8.2],
          [105.0, -7.2],
          [99.0, -2.5],
          [95.5, 4.0],
          [98.0, 6.0],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'beringia_west', name: 'Beringia (Western Shelf)', emergenceThresholdM: -45 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [165.0, 68.5],
          [180.0, 71.0],
          [180.0, 58.0],
          [170.0, 59.5],
          [165.0, 63.0],
          [165.0, 68.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'beringia_east', name: 'Beringia (Eastern Shelf)', emergenceThresholdM: -45 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-180.0, 71.0],
          [-158.0, 70.5],
          [-157.0, 56.5],
          [-168.0, 54.5],
          [-180.0, 58.0],
          [-180.0, 71.0],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'doggerland', name: 'Doggerland', emergenceThresholdM: -35 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-4.0, 58.5],
          [8.5, 57.5],
          [9.0, 53.5],
          [2.5, 50.8],
          [-5.5, 48.0],
          [-7.5, 51.5],
          [-4.0, 58.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'persian_gulf', name: 'Gulf Oasis', emergenceThresholdM: -40 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [48.0, 30.2],
          [56.5, 26.8],
          [56.0, 24.5],
          [49.0, 26.5],
          [48.0, 30.2],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'east_china_shelf', name: 'East China & Yellow Sea Shelf', emergenceThresholdM: -50 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [119.0, 39.5],
          [126.5, 39.0],
          [129.0, 33.5],
          [122.0, 25.5],
          [118.0, 24.5],
          [119.0, 39.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'adriatic_plain', name: 'Great Adriatic Plain', emergenceThresholdM: -55 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [12.2, 45.6],
          [14.5, 45.2],
          [16.8, 42.6],
          [15.2, 41.8],
          [12.5, 44.0],
          [12.2, 45.6],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'patagonian_shelf', name: 'Patagonian Shelf', emergenceThresholdM: -65 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-65.0, -40.5],
          [-60.0, -42.5],
          [-58.0, -51.5],
          [-67.5, -53.5],
          [-68.5, -45.5],
          [-65.0, -40.5],
        ]],
      },
    },
  ],
};

/**
 * Major Quaternary ice sheet footprints (scaled dynamically by global ice volume percentage).
 */
export const QUATERNARY_ICE_SHEETS: FeatureCollection<Polygon, IceSheetFeatureProperties> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { id: 'laurentide', name: 'Laurentide & Cordilleran Ice Sheets', minIceVolumePct: 28 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-138.0, 69.5],
          [-118.0, 74.0],
          [-80.0, 75.0],
          [-56.0, 56.0],
          [-67.0, 44.5],
          [-78.0, 41.5],
          [-89.0, 40.5],
          [-99.0, 44.5],
          [-114.0, 48.0],
          [-124.0, 49.0],
          [-135.0, 57.5],
          [-145.0, 61.0],
          [-138.0, 69.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'greenland_lgm', name: 'Greenland Ice Sheet', minIceVolumePct: 5 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-54.0, 81.5],
          [-20.0, 82.5],
          [-18.0, 70.0],
          [-43.0, 60.0],
          [-53.0, 66.0],
          [-68.0, 76.5],
          [-54.0, 81.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'fennoscandian', name: 'Fennoscandian & British–Irish Ice Sheet', minIceVolumePct: 35 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-9.5, 54.0],
          [-4.0, 59.5],
          [10.0, 70.5],
          [32.0, 71.0],
          [46.0, 67.5],
          [40.0, 58.0],
          [24.0, 53.5],
          [11.0, 53.0],
          [-2.0, 52.5],
          [-9.5, 54.0],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'barents_kara', name: 'Barents–Kara Ice Sheet', minIceVolumePct: 55 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [18.0, 78.5],
          [75.0, 79.5],
          [98.0, 76.5],
          [92.0, 71.5],
          [56.0, 68.5],
          [32.0, 71.0],
          [18.0, 78.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'patagonian_ice', name: 'Patagonian Ice Sheet', minIceVolumePct: 45 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-74.5, -39.5],
          [-71.5, -40.5],
          [-71.0, -53.5],
          [-74.8, -54.0],
          [-75.5, -46.5],
          [-74.5, -39.5],
        ]],
      },
    },
    {
      type: 'Feature',
      properties: { id: 'tibetan_alpine', name: 'Tibetan & Himalayan Glaciation', minIceVolumePct: 50 },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [73.0, 37.5],
          [88.0, 36.5],
          [97.0, 31.5],
          [91.0, 28.5],
          [78.0, 31.5],
          [73.0, 37.5],
        ]],
      },
    },
  ],
};
