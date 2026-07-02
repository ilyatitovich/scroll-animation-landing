export type Product = {
  gradient: '02' | '03' | '04' | '05'
  tileColor: string
  category: string
  taste: string
  flavor: string
  ingredients: string
  info: string
  production: string
  result: string
  origin?: string
  imageId: string
}

export const mocktails: Product[] = [
  {
    gradient: '03',
    tileColor: '#ffe5cc',
    category: 'Mocktail',
    taste: 'Grapefruit',
    flavor:
      'The Original recipe, the flavour that started it all. Fresh zest of grapefruit with a twist of Sauvignon Blanc.',
    ingredients:
      'Carbonated water, sugars (cold-pressed Ruby Red grapefruit, raw cane sugar), natural flavors, acerola cherry powder, citric acid, Himalayan pink salt, calcium citrate, hop essential oil, grapefruit essential oil.',
    info: '100% Natural • 15 Calories • 3g Natural Sugar • No Artificial Flavours or Sweeteners',
    production:
      'Made with 100% natural ingredients, crafted from cold-pressed fruits, and proudly made in Canada.',
    result:
      'The result is lively and refreshing, blending fresh grapefruit zest with a gentle Sauvignon Blanc nuance for a clean, balanced finish.',
    imageId: '189f08567d/mocktail-grapefruit.png'
  },
  {
    gradient: '02',
    tileColor: '#ffcabd',
    category: 'Mocktail',
    taste: 'Cranberry Lemon',
    flavor:
      'Bright, tart, and endlessly refreshing. A taste that feels like sun on your skin and nowhere to be — lemon and cranberry in their most effortless form.',
    ingredients:
      'Carbonated water, Cold pressed lemon juice, Sugars (Raw cane sugar), Cranberry juice, Natural flavors, Acerola cherry powder, Calcium citrate, Himalayan pink salt, Hop essential oil.',
    info: '100% Natural • 15 Calories • 3g Natural Sugar • No Artificial Flavours or Sweeteners',
    production:
      'Made with 100% natural ingredients, crafted from cold-pressed fruits, and proudly made in Canada.',
    result:
      'The result is a crisp, vibrant sip with bright citrus lift, lively cranberry tartness, and a clean, refreshing finish.',
    imageId: '0b97937bad/mocktail-lemon-cranberry.png'
  },
  {
    gradient: '04',
    tileColor: '#ffd1da',
    category: 'Mocktail',
    taste: 'Shirley Temple',
    flavor:
      'A classic reimagined — bright lime, sun-kissed lemon, and a hint of cherry sweetness for a naturally sparkling twist on nostalgia. Pure, refreshing, and made for grown-up taste.',
    origin:
      ' Crafted with Canadian Water and Dark cherries sourced from the Okanagan Valley in British Columbia.',
    ingredients:
      'Carbonated water, Sugars (Raw cane sugar, Okanagan dark cherry juice), cold pressed lemon juice, Agave inulin, Natural flavors, Acerola cherry powder, Citric acid, Himalayan pink salt, Calcium citrate.',
    info: '100% Natural • 15 Calories • 3g Natural Sugar • No Artificial Flavours or Sweeteners',
    production:
      'Made with 100% natural ingredients, crafted from cold-pressed fruits, and proudly made in Canada.',
    result:
      'The result is a bright, balanced sip with lifted citrus, soft cherry sweetness, and a clean, refreshing finish. A nostalgic classic, thoughtfully reimagined.',
    imageId: '2ca1e13e53/aupale-mocktail.png'
  },
  {
    gradient: '05',
    tileColor: '#a9e5a9',
    category: 'Mocktail',
    taste: 'Lime Basil',
    flavor:
      ' Bright, bold, and effortlessly fresh — lime and basil collide in a taste that feels like sunshine after rain. Zesty citrus and aromatic greens for when ordinary refreshment just won’t cut it.',
    origin:
      'Crafted with Canadian water and Mexican limes sourced from the regions of Veracruz and Oaxaca.',
    ingredients:
      'Carbonated water, Cold pressed lime juice, Sugars (Raw cane sugar), Acerola cherry powder, Natural flavors, Himalayan pink salt, Calcium citrate, Hop essential oil.',
    info: '100% Natural • 15 Calories • 3g Natural Sugar • No Artificial Flavours or Sweeteners',
    production:
      'Made with 100% natural ingredients, crafted from cold-pressed fruits, and proudly made in Canada.',
    result:
      'Ultra pure for a smoothest ever feel. Subtle herbal aroma. Lightly spiced perfume. Soft lime notes. Goes down like silk.',
    imageId: '40ad397e6d/mocktail-lime-basil.png'
  }
]
