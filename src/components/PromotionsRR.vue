<template>
  <section class="promotions">
    <div class="container">
      <h2 class="promotions-title">PROMOCIONES & BENEFICIOS</h2>

      <div v-if="visiblePromos.length" class="promos">
        <article class="promo" v-for="p in visiblePromos" :key="p.id">
          <div class="promo-media">
            <img
              class="promo-img"
              :src="productImageSrc(p.image)"
              :alt="p.name"
              @error="onProductImageError"
            />
            <div class="discount-badge">OFERTA -{{ p.discount }}%</div>
          </div>

          <div class="promo-body">
            <div class="brand-row">
              <img
                v-if="p.brandLogo"
                class="brand-logo"
                :src="p.brandLogo"
                :alt="p.brandName"
                @error="(e) => { (e.target as HTMLImageElement).style.display = 'none' }"
              />
              <span class="tag-pill">{{ p.categoryName }}</span>
            </div>

            <h3 class="promo-title">{{ p.name }}</h3>

            <div class="price-row">
              <div class="price-old" v-if="p.originalPrice">${{ p.originalPrice.toLocaleString() }}</div>
              <div class="price-new">${{ p.salePrice.toLocaleString() }}</div>
            </div>

            <div class="promo-actions">
              <button class="add-cart" @click="addToCart(p)">Añadir al carrito</button>
            </div>
          </div>
        </article>
      </div>

      <div v-else class="promos-empty">
        <p>Próximamente encontrarás aquí nuestras promociones disponibles.</p>
      </div>

      <div v-if="preview && promos.length > previewLimit" class="promos-more">
        <RouterLink to="/promociones" class="btn-ver-mas">Ver más ofertas</RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCart } from '@/composables/useCart'
import { useProducts } from '@/composables/useProducts'
import { useBrands } from '@/composables/useBrands'
import { precioActual, precioAnterior, descuentoPercent, isTireProduct } from '@/types/ProductType'
import { productImageSrc, onProductImageError } from '@/utils/imageFallback'
import type { Product } from '@/types/ProductType'

const props = withDefaults(defineProps<{ preview?: boolean; previewLimit?: number }>(), {
  preview: false,
  previewLimit: 6,
})

const { addToCart: cartAddToCart } = useCart()
const { products, loadProducts, getCategoryById } = useProducts()
const { brands, loadBrands, resolveBrandName } = useBrands()

onMounted(async () => {
  await Promise.all([loadProducts(), loadBrands()])
})

const promos = computed(() =>
  products.value
    .filter(
      (p) =>
        !p.isShowcase &&
        p.status === 'available' &&
        (p.precioPromocionalIvaIncluido ?? 0) > 0 &&
        precioAnterior(p) !== undefined
    )
    .map((p: Product) => ({
      product: p,
      id: p.id,
      name: p.name,
      image: p.images[0] || '',
      brandName: resolveBrandName(p.brandId, p.brandName),
      brandLogo: brands.value.find((b) => b.id === String(p.brandId))?.logoUrl || '',
      categoryName: p.categoryName || getCategoryById(p.category)?.name || 'Llantas',
      originalPrice: precioAnterior(p)!,
      salePrice: precioActual(p),
      discount: descuentoPercent(p)
    }))
    .sort((a, b) => {
      const aTire = isTireProduct(a.product) ? 0 : 1
      const bTire = isTireProduct(b.product) ? 0 : 1
      return aTire - bTire || b.discount - a.discount
    })
)

const visiblePromos = computed(() =>
  props.preview ? promos.value.slice(0, props.previewLimit) : promos.value
)

const addToCart = (p: (typeof promos.value)[number]) => {
  cartAddToCart(
    {
      id: p.id,
      name: p.name,
      price: p.salePrice,
      image: p.image,
      category: p.categoryName,
      description: p.name,
      inStock: true
    },
    1
  )
}

defineOptions({ name: 'PromotionsRR' })
</script>

<style scoped>
:root { --accent: #f59e0b; --card-bg: #ffffff; --page-bg: #111111 }
.promotions { padding: 40px 0; background: var(--page-bg); color: #fff }
.container { max-width:1200px; margin:0 auto; padding: 0 18px }
.promotions-title { text-align: center; color: var(--accent); font-weight:900; margin: 0 0 12px; font-size: 35px; letter-spacing: 1px; text-transform:uppercase }
.promos-empty { text-align: center; color: #cbd5e1; padding: 24px 0 }
.promos-more { display: flex; justify-content: center; margin-top: 28px }
.btn-ver-mas { display: inline-block; background: #dc2626; color: #fff; text-decoration: none; font-weight: 900; padding: 12px 28px; border-radius: 6px; transition: background 0.2s ease }
.btn-ver-mas:hover { background: #b91c1c }
.promos { display:grid; grid-template-columns: repeat(3, 1fr); gap:20px; align-items:start }
.promo { background: var(--card-bg); border-radius: 10px; overflow: hidden; color: #111; box-shadow: 0 8px 20px rgba(0,0,0,0.5); display:flex; flex-direction:column; }
.promo-media { position: relative; width:100%; height:200px; overflow:hidden; background:#eee; display:flex; align-items:center; justify-content:center }
.promo-img { width:100%; height:100%; object-fit:cover; display:block }
.discount-badge { position:absolute; left:16px; top:12px; background: #0c0c0ce8; color:#df1717; padding:8px 10px; font-weight:800; border-radius:999px; font-size:0.85rem; box-shadow: 0 6px 18px rgba(0,0,0,0.2) }
.promo-body { padding:16px; display:flex; flex-direction:column; gap:10px; align-items:center}
.brand-row { display:flex; gap:12px; align-items:center; }
.brand-logo { max-height:56px; object-fit:contain; margin:0 8px 0 0 }
.tag-pill { background:#000; color:#fff; padding:6px 10px; border-radius:999px; font-weight:700; font-size:0.85rem }
.promo-title { margin:0; color: var(--accent); font-weight:800; font-size:1.05rem; text-transform:uppercase ; text-align: center;}
.price-row { display:flex; flex-direction:column; gap:6px; align-items:center; margin-top:6px }
.price-old { color:#9ca3af; text-decoration:line-through; font-weight:700 }
.price-new { color:#dc2626; font-weight:900; font-size:1.4rem }
.promo-actions { width:100%; display:flex; justify-content:center; margin-top:6px }
.add-cart { background:#dc2626; color:#fff; border:none; padding:12px 16px; border-radius:6px; font-weight:900; cursor:pointer; width:100% }

@media (max-width: 1100px) { .promos { grid-template-columns: repeat(2, 1fr) } }
@media (max-width: 720px) { .promos { grid-template-columns: 1fr } .promo-media { height:140px } .promotions-title { font-size:25px } .promo-body { align-items:center; text-align:center } .promo-actions { justify-content:center } .tag-pill { display:inline-block } }

</style>
