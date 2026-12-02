<script setup lang="ts">
import {
  formatDate,
  localizePath,
  useTranslations,
  type Language,
} from "../../i18n";
import { categoryLabel } from "../../data/post-options";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { PostSummary } from "../../lib/posts";

const props = defineProps<{ posts: PostSummary[]; lang: Language }>();
const t = useTranslations(props.lang);
const postsPath = localizePath(props.lang, "/posts/");
const label = (category: string) => categoryLabel(props.lang, category);

// Posts marked `carousel: true` in their frontmatter take priority. When none
// are marked, fall back to featured posts followed by the newest ones.
const MAX_SLIDES = 5;
const slides = computed(() => {
  const marked = props.posts.filter((post) => post.carousel);
  if (marked.length) return marked.slice(0, MAX_SLIDES);
  const featured = props.posts.filter((post) => post.featured);
  const rest = props.posts.filter((post) => !post.featured);
  return [...featured, ...rest].slice(0, MAX_SLIDES);
});
const index = ref(0);
const playing = ref(true);
const ready = ref(false);
let timer: number | undefined;

const stop = () => {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
};
const start = () => {
  stop();
  if (!playing.value || slides.value.length < 2) return;
  timer = window.setInterval(() => {
    index.value = (index.value + 1) % slides.value.length;
  }, 6000);
};
const go = (value: number) => {
  const total = slides.value.length;
  if (!total) return;
  index.value = ((value % total) + total) % total;
};
const goManual = (value: number) => {
  go(value);
  start();
};
const pause = () => stop();
const resume = () => {
  if (playing.value) start();
};
const toggle = () => {
  playing.value = !playing.value;
  playing.value ? start() : stop();
};
const onVisibility = () => {
  document.hidden ? stop() : resume();
};

// Pointer drag / touch swipe. Vertical touch scrolling stays native thanks to
// touch-action: pan-y, so only horizontal drags change the slide.
const dragX = ref<number | null>(null);
const dragged = ref(false);
const onPointerDown = (event: PointerEvent) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  dragX.value = event.clientX;
  dragged.value = false;
  pause();
};
const onPointerMove = (event: PointerEvent) => {
  if (dragX.value === null) return;
  if (Math.abs(event.clientX - dragX.value) > 10) dragged.value = true;
};
const onPointerUp = (event: PointerEvent) => {
  if (dragX.value === null) return;
  const dx = event.clientX - dragX.value;
  dragX.value = null;
  if (Math.abs(dx) > 40) {
    goManual(dx < 0 ? index.value + 1 : index.value - 1);
    // Let the click that follows the drag finish first, then re-enable links.
    window.setTimeout(() => {
      dragged.value = false;
    }, 0);
  } else {
    resume();
  }
};
const onPointerCancel = () => {
  dragX.value = null;
  dragged.value = false;
  resume();
};
const onClickCapture = (event: MouseEvent) => {
  if (!dragged.value) return;
  event.preventDefault();
  event.stopPropagation();
  dragged.value = false;
};

onMounted(() => {
  ready.value = true;
  start();
  document.addEventListener("visibilitychange", onVisibility);
});
onBeforeUnmount(() => {
  stop();
  document.removeEventListener("visibilitychange", onVisibility);
});
</script>

<template>
  <section
    v-if="slides.length"
    class="home-carousel"
    :data-ready="ready"
    aria-roledescription="carousel"
    :aria-label="t('carousel.label')"
    @mouseenter="pause"
    @mouseleave="resume"
    @focusin="pause"
    @focusout="resume"
  >
    <div
      class="carousel-slides"
      aria-live="off"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @click.capture="onClickCapture"
    >
      <article
        v-for="(post, i) in slides"
        v-show="i === index"
        :key="post.id"
        class="carousel-slide"
        role="group"
        aria-roledescription="slide"
        :aria-label="t('carousel.slide', { count: i + 1 })"
      >
        <a
          class="slide-link"
          :href="`${postsPath}${post.id}/`"
          draggable="false"
        >
          <div class="slide-media">
            <img
              v-if="post.cover"
              :src="post.cover"
              alt=""
              width="1200"
              height="480"
              :loading="i === 0 ? 'eager' : 'lazy'"
              draggable="false"
            />
            <span
              v-else
              class="slide-fallback icon-[lucide--notebook]"
              aria-hidden="true"
            ></span>
          </div>
          <div class="slide-body">
            <div class="slide-meta">
              <span class="slide-category">{{ label(post.category) }}</span>
              <time :datetime="post.date">{{ formatDate(lang, post.date) }}</time>
            </div>
            <h2>{{ post.title }}</h2>
            <p>{{ post.description }}</p>
            <span class="slide-more"
              >{{ t("post.minutes", { count: post.minutes })
              }}<span
                class="icon-[lucide--arrow-up-right]"
                aria-hidden="true"
              ></span
            ></span>
          </div>
        </a>
      </article>
    </div>
    <div v-if="slides.length > 1" class="carousel-controls">
      <div class="carousel-dots">
        <button
          v-for="(post, i) in slides"
          :key="post.id"
          class="carousel-dot"
          :class="{ active: i === index }"
          :aria-label="t('carousel.slide', { count: i + 1 })"
          :aria-current="i === index ? 'true' : undefined"
          @click="goManual(i)"
        ></button>
      </div>
      <button :aria-label="t('carousel.previous')" @click="goManual(index - 1)">
        <span class="icon-[lucide--chevron-left]" aria-hidden="true"></span>
      </button>
      <button :aria-label="t('carousel.next')" @click="goManual(index + 1)">
        <span class="icon-[lucide--chevron-right]" aria-hidden="true"></span>
      </button>
      <button
        class="play-toggle"
        :aria-label="playing ? t('carousel.pause') : t('carousel.play')"
        @click="toggle"
      >
        <span
          :class="
            playing ? 'icon-[lucide--pause]' : 'icon-[lucide--play]'
          "
          aria-hidden="true"
        ></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.home-carousel {
  margin-bottom: 18px;
}
.carousel-slides {
  touch-action: pan-y;
  user-select: none;
}
.carousel-slide {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}
.slide-link {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  min-height: 280px;
  -webkit-user-drag: none;
}
.slide-link:hover h2 {
  color: var(--accent);
}
.slide-media {
  position: relative;
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 220px;
  background: linear-gradient(135deg, var(--accent-soft), var(--surface));
  overflow: hidden;
}
.slide-media img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  -webkit-user-drag: none;
}
.slide-fallback {
  font-size: 48px;
  color: var(--muted);
}
.slide-body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  padding: 26px 30px;
  min-width: 0;
}
.slide-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 14px;
}
.slide-category {
  color: var(--accent);
  font-weight: 500;
}
.slide-body h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.3;
  transition: color 0.18s;
}
.slide-body p {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}
.slide-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: var(--accent);
  font-size: 14px;
}
.carousel-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 10px;
}
.carousel-controls > button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--card);
  color: var(--muted);
}
.carousel-controls > button:hover {
  border-color: var(--accent);
  color: var(--accent);
}
.carousel-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-right: auto;
}
.carousel-dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--line-strong);
}
.carousel-dot.active {
  background: var(--accent);
}
@media (max-width: 760px) {
  .slide-link {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }
  .slide-media {
    width: 100%;
    min-height: 170px;
    aspect-ratio: 1200 / 480;
  }
  .slide-body {
    padding: 18px;
  }
  .slide-body h2 {
    font-size: 20px;
  }
}
</style>
