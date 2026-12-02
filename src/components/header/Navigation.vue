<script setup lang="ts">
import {
  languageNames,
  languages,
  localizePath,
  stripLanguage,
  useTranslations,
  type Language,
} from "../../i18n";
import { ref, onMounted, onUnmounted } from "vue";
import { getHeaderConfig } from "../../config";
import { initTheme, toggleTheme } from "../../scripts/theme";
const props = defineProps<{ pathname: string; lang: Language }>();
const t = useTranslations(props.lang);
const headerConfig = getHeaderConfig(props.lang);
const home = localizePath(props.lang, "/");
// Highlight any "0" in the logo text (e.g. a name like "r0ot").
const brandParts = headerConfig.title.split(/(0)/).filter(Boolean);
const languageBase = stripLanguage(props.pathname);
const isDark = ref(false);
const isAtTop = ref(true);
const ready = ref(false);
const menuOpen = ref(false);
const langOpen = ref(false);
const languageSwitch = ref<HTMLElement>();
const active = (url: string) =>
  url === home ? props.pathname === home : props.pathname.startsWith(url);
const handleScroll = () => {
  isAtTop.value = window.scrollY < 48;
};
const toggle = () => {
  isDark.value = toggleTheme() === "dark";
};
const openSearch = () => {
  menuOpen.value = false;
  window.dispatchEvent(new Event("site:search"));
};
const handleKey = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    menuOpen.value = false;
    langOpen.value = false;
  }
};
const handleOutside = (event: PointerEvent) => {
  if (
    langOpen.value &&
    languageSwitch.value &&
    !languageSwitch.value.contains(event.target as Node)
  ) {
    langOpen.value = false;
  }
};
onMounted(() => {
  ready.value = true;
  isDark.value = initTheme() === "dark";
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("keydown", handleKey);
  document.addEventListener("pointerdown", handleOutside);
});
onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("keydown", handleKey);
  document.removeEventListener("pointerdown", handleOutside);
});
</script>

<template>
  <header
    class="nav-header"
    :data-ready="ready"
    :class="{ scrolled: !isAtTop, 'menu-open': menuOpen }"
  >
    <div class="nav-inner shell">
      <a
        :href="home"
        class="brand"
        :aria-label="t('nav.brandHome', { site: headerConfig.title })"
        ><template v-for="(part, index) in brandParts" :key="index"
          ><span v-if="part === '0'" class="brand-zero">0</span
          ><template v-else>{{ part }}</template></template
        ></a
      >
      <nav
        :aria-label="t('nav.main')"
        :class="{ expanded: menuOpen }"
        id="main-navigation"
      >
        <a
          v-for="item in headerConfig.navLinks"
          :key="item.url"
          :href="item.url"
          :aria-current="active(item.url) ? 'page' : undefined"
          :class="{ active: active(item.url) }"
        >
          {{ item.name }}
        </a>
      </nav>
      <div class="nav-actions">
        <button
          class="search-trigger"
          @click="openSearch"
          :aria-label="t('nav.search')"
          :title="t('nav.searchHint')"
        >
          <span class="icon-[lucide--search]" aria-hidden="true"></span>
          <span class="search-label" aria-hidden="true">{{
            t("nav.search")
          }}</span>
        </button>
        <div ref="languageSwitch" class="language-switch">
          <button
            class="icon-button language-toggle"
            :aria-expanded="langOpen"
            aria-haspopup="true"
            :aria-label="t('nav.language')"
            :title="t('nav.language')"
            @click="langOpen = !langOpen"
          >
            {{ lang.toUpperCase()
            }}<span
              class="icon-[lucide--chevron-down] lang-caret"
              aria-hidden="true"
            ></span>
          </button>
          <ul
            v-if="langOpen"
            class="language-menu"
            role="menu"
            :aria-label="t('nav.language')"
          >
            <li v-for="value in languages" :key="value" role="none">
              <a
                role="menuitem"
                :href="localizePath(value, languageBase)"
                :hreflang="value"
                :lang="value"
                :class="{ active: value === lang }"
                :aria-current="value === lang ? 'true' : undefined"
                @click="langOpen = false"
              >
                <span>{{ languageNames[value] }}</span>
                <span class="language-code">{{ value.toUpperCase() }}</span>
              </a>
            </li>
          </ul>
        </div>
        <button
          class="icon-button"
          @click="toggle"
          :aria-label="isDark ? t('nav.light') : t('nav.dark')"
          :title="t('nav.theme')"
        >
          <span
            :class="isDark ? 'icon-[lucide--moon]' : 'icon-[lucide--sun]'"
          ></span>
        </button>
        <button
          class="icon-button menu-toggle"
          @click="menuOpen = !menuOpen"
          :aria-expanded="menuOpen"
          aria-controls="main-navigation"
          :aria-label="menuOpen ? t('nav.closeMenu') : t('nav.openMenu')"
        >
          <span
            :class="menuOpen ? 'icon-[lucide--x]' : 'icon-[lucide--menu]'"
          ></span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav-header {
  position: fixed;
  inset: 0 0 auto;
  height: 60px;
  z-index: 40;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  color: var(--text);
  transition: box-shadow 0.25s;
}
.nav-header.scrolled,
.nav-header.menu-open {
  box-shadow: 0 1px 8px #00000012;
}
.nav-inner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  height: 100%;
  width: 100%;
}
.brand {
  grid-column: 1;
  justify-self: start;
  font-size: 19px;
  font-weight: 600;
  white-space: nowrap;
}
nav {
  grid-column: 2;
  display: flex;
  align-self: stretch;
  gap: 26px;
}
nav a {
  display: flex;
  align-items: center;
  gap: 7px;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  font-size: 15px;
  color: var(--muted);
}
nav a:hover {
  color: var(--text);
}
nav a.active {
  color: var(--text);
  border-bottom-color: var(--accent);
}
.nav-actions {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 6px;
}
.icon-button {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  font-size: 18px;
}
.icon-button:hover {
  color: var(--text);
  border-color: var(--line);
}
.language-switch {
  position: relative;
}
.language-toggle {
  font-size: 13px;
  font-weight: 600;
  gap: 1px;
}
.lang-caret {
  font-size: 12px;
}
.language-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 50;
  width: 168px;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: var(--shadow-lg);
}
.language-menu a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 5px;
  font-size: 14px;
  color: var(--text);
}
.language-menu a:hover,
.language-menu a:focus-visible {
  background: var(--surface);
}
.language-menu a.active {
  color: var(--accent);
}
.language-code {
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}
.search-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  min-width: 170px;
  padding: 0 12px;
  margin-right: 6px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  color: var(--muted);
  font-size: 14px;
}
.search-trigger:hover {
  border-color: var(--line-strong);
  color: var(--text);
}
.search-label {
  flex: 1;
  text-align: left;
}
.menu-toggle {
  display: none;
}
@media (max-width: 990px) {
  nav {
    gap: 18px;
  }
  .search-trigger {
    min-width: 0;
    width: 36px;
    padding: 0;
    margin: 0;
    justify-content: center;
    border-color: transparent;
    background: transparent;
    font-size: 18px;
  }
  .search-label {
    display: none;
  }
}
@media (max-width: 760px) {
  .nav-header {
    height: 56px;
  }
  .nav-actions {
    gap: 2px;
  }
  .menu-toggle {
    display: grid;
  }
  nav {
    display: none;
  }
  nav.expanded {
    display: flex;
    flex-direction: column;
    gap: 0;
    position: absolute;
    inset: 56px 0 auto;
    padding: 6px 16px 10px;
    border-bottom: 1px solid var(--line);
    background: var(--card);
  }
  nav.expanded a {
    padding: 12px 0;
    border-bottom: 1px solid var(--line);
    margin: 0;
  }
  nav.expanded a:last-child {
    border-bottom: 0;
  }
  nav.expanded a.active {
    color: var(--accent);
  }
}
</style>
