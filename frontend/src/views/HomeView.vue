<template>
  <GoogleOneTap :enabled="googleOneTapEligible" :client-id="googleOneTapClientID" />

  <!-- Configured home content replaces the default landing page while retaining the independent One Tap control. -->
  <div v-if="homeContent" class="min-h-screen">
    <!-- HTTP(S) content is embedded directly as the configured full-page destination. -->
    <iframe
      v-if="isHomeContentUrl"
      :src="homeContent.trim()"
      class="h-screen w-full border-0"
      allowfullscreen
    ></iframe>
    <!-- Administrator-configured HTML is inserted directly; this rendering path performs no additional HTML sanitization. -->
    <div v-else v-html="homeContent"></div>
  </div>

  <!-- The built-in landing page preserves the full-width application header and language switcher. -->
  <div
    v-else
    class="relative flex min-h-screen flex-col overflow-x-clip bg-white pt-[var(--header-h)] text-gray-950 dark:bg-[var(--page-bg)] dark:text-white"
  >
    <!-- Share the full-width application header including search, navigation, theme, and locale switcher. -->
    <AppHeader public-page />

    <main v-content-reveal="motionRoute?.path" class="relative z-10 flex-1">
      <!-- Section 1: Spatial Hero & Interactive Console Stage -->
      <section class="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20">
        <div class="mx-auto max-w-5xl">
          <div class="mx-auto max-w-4xl text-center">
            <div
              class="mb-6 inline-flex items-center gap-2 rounded-full border border-gray-200/80 bg-gray-100 px-4 py-1.5 text-xs font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-dark-300"
            >
              <Icon name="sparkles" size="xs" class="text-primary-600 dark:text-primary-500" />
              <span>{{ t('home.spatial.kicker') }}</span>
            </div>

            <h1
              v-if="hasCustomHeroTitle"
              class="text-4xl font-bold leading-[1.14] tracking-tight text-gray-950 dark:text-white sm:text-5xl md:text-6xl"
            >
              {{ customHeroTitle }}
            </h1>
            <h1
              v-else
              class="text-4xl font-bold leading-[1.16] tracking-tight text-gray-950 dark:text-white sm:text-5xl md:text-6xl"
            >
              <span>{{ t('home.spatial.heroLead') }}</span>
              <br />
              <span class="home-hero-gradient">{{ t('home.spatial.heroHighlight') }}</span>
            </h1>

            <p
              class="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 dark:text-dark-300 sm:text-lg"
            >
              {{ homeHeroSubtitle }}
            </p>

            <div class="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <router-link
                :to="isAuthenticated ? dashboardPath : '/login'"
                class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
              >
                <span>{{
                  isAuthenticated ? t('home.goToDashboard') : t('home.spatial.startNow')
                }}</span>
                <Icon name="arrowRight" size="sm" :stroke-width="2" />
              </router-link>

              <a
                v-if="docUrl"
                :href="docUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gray-200 bg-gray-100 px-7 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-200/80 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                <Icon name="book" size="sm" />
                <span>{{ t('home.spatial.readDocs') }}</span>
              </a>
              <router-link
                v-else
                to="/models"
                class="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-gray-200 bg-gray-100 px-7 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-200/80 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                <Icon name="modelMarketplace" size="sm" />
                <span>{{ t('home.exploreMarketplace') }}</span>
              </router-link>
            </div>
          </div>

          <!-- Focal Interactive Spatial Console Stage -->
          <div class="relative mx-auto mt-14 max-w-5xl sm:mt-16">
            <div
              class="home-prism-aura pointer-events-none opacity-55 dark:opacity-50"
              aria-hidden="true"
            ></div>

            <div
              class="relative overflow-hidden rounded-dialog border border-white/15 bg-gray-900 text-gray-100 shadow-2xl dark:border-dark-500 dark:bg-dark-950"
            >
              <div
                class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-3.5"
              >
                <div class="flex flex-wrap items-center gap-4">
                  <div class="flex items-center gap-1.5" aria-hidden="true">
                    <span class="h-3 w-3 rounded-full bg-rose-500"></span>
                    <span class="h-3 w-3 rounded-full bg-amber-400"></span>
                    <span class="h-3 w-3 rounded-full bg-emerald-500"></span>
                  </div>

                  <div
                    class="flex flex-wrap items-center gap-1 rounded-full bg-white/[0.06] p-1"
                    role="tablist"
                    aria-label="Demo model selector"
                  >
                    <button
                      v-for="item in consoleModels"
                      :key="item.key"
                      type="button"
                      role="tab"
                      :aria-selected="activeDemoModel === item.key"
                      @click="activeDemoModel = item.key"
                      :class="[
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition',
                        activeDemoModel === item.key
                          ? 'bg-white text-gray-950 shadow-sm'
                          : 'text-gray-400 hover:text-white',
                      ]"
                    >
                      <ProviderIcon
                        :brand="item.brand"
                        :color="
                          item.brand === 'OpenAI'
                            ? activeDemoModel === item.key
                              ? '#111827'
                              : '#e4e4e7'
                            : undefined
                        "
                        size="14px"
                      />
                      <span>{{ item.label }}</span>
                    </button>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <div
                    class="flex items-center gap-1 rounded-full bg-white/[0.06] p-1"
                    role="tablist"
                    aria-label="SDK language selector"
                  >
                    <button
                      v-for="sdk in consoleSdks"
                      :key="sdk.key"
                      type="button"
                      role="tab"
                      :aria-selected="activeDemoSdk === sdk.key"
                      @click="activeDemoSdk = sdk.key"
                      :class="[
                        'rounded-full px-2.5 py-1 text-xs font-medium transition',
                        activeDemoSdk === sdk.key
                          ? 'bg-white/15 text-white'
                          : 'text-gray-400 hover:text-white',
                      ]"
                    >
                      {{ sdk.label }}
                    </button>
                  </div>

                  <button
                    type="button"
                    @click="copyConsoleCode"
                    class="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-gray-300 transition hover:bg-white/15 hover:text-white"
                  >
                    <Icon :name="codeCopied ? 'check' : 'copy'" size="xs" />
                    <span>{{
                      codeCopied ? t('home.spatial.copied') : t('home.spatial.copyCode')
                    }}</span>
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-1 lg:grid-cols-12">
                <div
                  class="overflow-x-auto border-b border-white/10 p-6 font-mono text-xs leading-6 text-gray-200 lg:col-span-7 lg:border-b-0 lg:border-r"
                >
                  <pre class="m-0 whitespace-pre"><code>{{ activeConsoleSnippet }}</code></pre>
                </div>

                <div class="flex flex-col justify-between bg-white/[0.02] p-6 lg:col-span-5">
                  <div>
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-medium text-gray-400">{{
                        t('home.spatial.consolePreview')
                      }}</span>
                      <span
                        class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400"
                      >
                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                        200 OK
                      </span>
                    </div>

                    <div
                      class="mt-4 rounded-surface border border-white/10 bg-white/[0.04] p-4 text-xs leading-6 text-gray-200"
                    >
                      <div class="mb-2 flex items-center gap-2 font-semibold text-white">
                        <ProviderIcon
                          :brand="activeDemoMeta.brand"
                          :color="activeDemoMeta.brand === 'OpenAI' ? '#ffffff' : undefined"
                          size="14px"
                        />
                        <span>{{ activeDemoMeta.label }}</span>
                      </div>
                      <p class="m-0 text-gray-300">{{ activeDemoMeta.reply }}</p>
                    </div>
                  </div>

                  <div class="mt-5 grid grid-cols-2 gap-3 text-xs">
                    <div class="rounded-surface border border-white/10 bg-white/[0.03] p-3">
                      <div class="text-gray-400">{{ t('home.spatial.ttftLabel') }}</div>
                      <div class="mt-1 font-mono font-semibold tabular-nums text-white">
                        {{ activeDemoMeta.ttft }}
                      </div>
                    </div>
                    <div class="rounded-surface border border-white/10 bg-white/[0.03] p-3">
                      <div class="text-gray-400">{{ t('home.spatial.endpointLabel') }}</div>
                      <div
                        class="mt-1 truncate font-mono font-semibold text-primary-400"
                        :title="activeDemoMeta.endpoint"
                      >
                        {{ activeDemoMeta.endpoint }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Asymmetric Bento Showcase -->
      <section id="home-features" class="bg-gray-50 px-4 py-20 dark:bg-dark-900 sm:px-6 sm:py-24">
        <div class="mx-auto max-w-5xl">
          <div class="max-w-2xl">
            <p
              class="text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-500"
            >
              {{ t('home.spatial.featuresEyebrow') }}
            </p>
            <h2
              class="mt-3 text-3xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-4xl"
            >
              {{ t('home.spatial.featuresTitle') }}
            </h2>
          </div>

          <div class="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12">
            <!-- Bento 1: Dark Multi-Protocol Hardware Card -->
            <article
              class="relative flex min-h-[296px] flex-col justify-between overflow-hidden rounded-dialog border border-white/15 bg-gray-900 p-8 text-white dark:border-dark-500 dark:bg-dark-800 md:col-span-7"
            >
              <div class="home-bento-glow pointer-events-none" aria-hidden="true"></div>
              <div class="relative z-10">
                <span
                  class="inline-flex h-10 w-10 items-center justify-center rounded-surface bg-white/10 text-primary-400"
                >
                  <Icon name="bolt" size="md" />
                </span>
                <h3 class="mt-5 text-2xl font-bold tracking-tight text-white">
                  {{ t('home.spatial.bentoGatewayTitle') }}
                </h3>
                <p class="mt-2.5 max-w-md text-sm leading-relaxed text-gray-300">
                  {{ t('home.spatial.bentoGatewayDesc') }}
                </p>
              </div>
              <div class="relative z-10 mt-6 flex flex-wrap gap-2">
                <span
                  v-for="chip in bentoProtocolChips"
                  :key="chip.label"
                  class="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-gray-200"
                >
                  <ProviderIcon
                    :brand="chip.brand"
                    :color="chip.brand === 'OpenAI' ? '#e4e4e7' : undefined"
                    size="14px"
                  />
                  <span>{{ chip.label }}</span>
                </span>
              </div>
            </article>

            <!-- Bento 2: Availability & Failover Card -->
            <article
              class="flex min-h-[296px] flex-col justify-between rounded-dialog border border-gray-200/80 bg-white p-8 dark:border-dark-500 dark:bg-dark-800 md:col-span-5"
            >
              <div>
                <p
                  class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-dark-400"
                >
                  {{ t('home.spatial.bentoSchedulerEyebrow') }}
                </p>
                <div
                  class="mt-3 text-4xl font-bold tracking-tight tabular-nums text-primary-600 dark:text-primary-500 sm:text-5xl"
                >
                  99.98%
                </div>
                <h3 class="mt-3 text-lg font-bold text-gray-950 dark:text-white">
                  {{ t('home.spatial.bentoFailoverTitle') }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-300">
                  {{ t('home.spatial.bentoFailoverDesc') }}
                </p>
              </div>
              <div class="mt-6 flex items-center gap-1.5" aria-hidden="true">
                <span
                  v-for="barIndex in 16"
                  :key="barIndex"
                  :class="[
                    'h-6 flex-1 rounded-full',
                    barIndex === 12 ? 'bg-amber-400' : 'bg-emerald-500/85',
                  ]"
                ></span>
              </div>
            </article>

            <!-- Bento 3: Sticky Session & Cache Hits Card -->
            <article
              class="flex min-h-[296px] flex-col justify-between rounded-dialog border border-gray-200/80 bg-white p-8 dark:border-dark-500 dark:bg-dark-800 md:col-span-5"
            >
              <div>
                <span
                  class="inline-flex h-10 w-10 items-center justify-center rounded-surface bg-primary-600/10 text-primary-600 dark:bg-primary-500/15 dark:text-primary-500"
                >
                  <Icon name="shieldCheck" size="md" />
                </span>
                <h3 class="mt-5 text-lg font-bold text-gray-950 dark:text-white">
                  {{ t('home.spatial.bentoSessionTitle') }}
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-gray-600 dark:text-dark-300">
                  {{ t('home.spatial.bentoSessionDesc') }}
                </p>
              </div>
              <div
                class="mt-6 rounded-surface bg-gray-100 px-3.5 py-2.5 font-mono text-xs text-gray-600 dark:bg-white/[0.06] dark:text-dark-300"
              >
                {{ t('home.spatial.bentoSessionTag') }}
              </div>
            </article>

            <!-- Bento 4: Real-Time Billing Sparkline Card -->
            <article
              class="flex min-h-[296px] flex-col justify-between rounded-dialog border border-gray-200/80 bg-white p-8 dark:border-dark-500 dark:bg-dark-800 md:col-span-7"
            >
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 class="text-lg font-bold text-gray-950 dark:text-white">
                    {{ t('home.spatial.bentoBillingTitle') }}
                  </h3>
                  <p class="mt-2 max-w-md text-sm leading-relaxed text-gray-600 dark:text-dark-300">
                    {{ t('home.spatial.bentoBillingDesc') }}
                  </p>
                </div>
                <span
                  class="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                >
                  {{ t('home.spatial.bentoBillingTag') }}
                </span>
              </div>
              <svg
                class="mt-6 h-32 w-full text-primary-600 dark:text-primary-500"
                viewBox="0 0 600 140"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="home-billing-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
                    <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 116 C 42 110, 62 106, 100 100 C 138 94, 162 84, 200 72 C 238 60, 262 34, 300 44 C 338 54, 362 64, 400 56 C 438 48, 462 32, 500 22 C 538 12, 566 10, 600 6 L 600 140 L 0 140 Z"
                  fill="url(#home-billing-area)"
                />
                <path
                  d="M 0 116 C 42 110, 62 106, 100 100 C 138 94, 162 84, 200 72 C 238 60, 262 34, 300 44 C 338 54, 362 64, 400 56 C 438 48, 462 32, 500 22 C 538 12, 566 10, 600 6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                />
              </svg>
            </article>
          </div>
        </div>
      </section>

      <!-- Section 3: Live Model Plaza Preview -->
      <section id="home-models" class="px-4 py-20 sm:px-6 sm:py-24">
        <div class="mx-auto max-w-5xl">
          <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p
                class="text-xs font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-500"
              >
                {{ t('home.spatial.plazaEyebrow') }}
              </p>
              <h2
                class="mt-3 text-3xl font-bold tracking-tight text-gray-950 dark:text-white sm:text-4xl"
              >
                {{ t('home.spatial.plazaTitle') }}
              </h2>
            </div>

            <div
              class="inline-flex w-fit items-center gap-1 rounded-full bg-gray-100 p-1 dark:bg-white/[0.08]"
              role="tablist"
              aria-label="Model platform filter"
            >
              <button
                v-for="tab in platformFilters"
                :key="tab.key"
                type="button"
                role="tab"
                :aria-selected="activePlatform === tab.key"
                @click="activePlatform = tab.key"
                :class="[
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                  activePlatform === tab.key
                    ? 'bg-white text-gray-950 shadow-sm dark:bg-white/15 dark:text-white'
                    : 'text-gray-600 hover:text-gray-950 dark:text-dark-300 dark:hover:text-white',
                ]"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>

          <div
            v-if="homeMarketplaceLoading"
            class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <span role="status" :aria-label="t('common.loading')" class="sr-only"></span>
            <article
              v-for="placeholder in 8"
              :key="placeholder"
              class="rounded-dialog border border-gray-200/80 bg-gray-50 p-5 dark:border-white/10 dark:bg-dark-900"
              aria-hidden="true"
              aria-busy="true"
              data-loading-skeleton
            >
              <div class="flex items-center justify-between">
                <Skeleton :width="32" :height="32" class="rounded-surface" />
                <Skeleton :width="44" :height="20" class="rounded-full" />
              </div>
              <Skeleton width="78%" :height="16" class="mt-4" />
              <Skeleton width="52%" :height="12" class="mt-2" />
              <div
                class="mt-4 flex justify-between border-t border-gray-200/80 pt-3 dark:border-white/10"
              >
                <Skeleton :width="68" :height="12" />
                <Skeleton :width="68" :height="12" />
              </div>
            </article>
          </div>

          <div
            v-else-if="visiblePlazaModels.length === 0"
            class="mt-10 rounded-dialog border border-gray-200/80 bg-gray-50 px-6 py-10 text-center text-sm text-gray-500 dark:border-white/10 dark:bg-dark-900 dark:text-dark-400"
          >
            {{ homeMarketplaceError ? t('home.providers.unavailable') : t('home.providers.empty') }}
          </div>

          <div v-else class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article
              v-for="item in visiblePlazaModels"
              :key="item.key"
              class="flex flex-col justify-between rounded-dialog border border-gray-200/80 bg-gray-50 p-5 transition duration-fast hover:-translate-y-0.5 hover:bg-white hover:shadow-md dark:border-dark-500 dark:bg-dark-950 dark:hover:bg-dark-800"
            >
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-surface bg-white shadow-sm dark:bg-white/10"
                  >
                    <ModelIcon :model="item.model.id" size="18px" />
                  </span>
                  <span
                    v-if="item.rateLabel"
                    class="rounded-full bg-primary-600/10 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary-600 dark:bg-primary-500/15 dark:text-primary-400"
                  >
                    {{ item.rateLabel }}
                  </span>
                </div>

                <h3
                  class="mt-4 truncate text-sm font-bold text-gray-950 dark:text-white"
                  :title="item.model.display_name || item.model.id"
                >
                  {{ item.model.display_name || item.model.id }}
                </h3>
                <p
                  class="mt-0.5 truncate text-xs text-gray-500 dark:text-dark-400"
                  :title="item.groupName"
                >
                  {{ item.groupName }}
                </p>
              </div>

              <div
                class="mt-4 flex items-center justify-between gap-2 border-t border-gray-200/80 pt-3 text-xs tabular-nums text-gray-500 dark:border-white/10 dark:text-dark-400"
              >
                <span class="truncate">{{ item.priceLeft }}</span>
                <span class="shrink-0">{{ item.priceRight }}</span>
              </div>
            </article>
          </div>

          <div class="mt-9 text-center">
            <router-link
              to="/models"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition hover:underline dark:text-primary-500"
            >
              <span>{{ t('home.spatial.exploreAllModels') }}</span>
              <Icon name="arrowRight" size="sm" />
            </router-link>
          </div>
        </div>
      </section>
    </main>

    <!-- Full-width footer preserving branding, operator text lines, and quick links. -->
    <footer
      class="relative z-10 border-t border-gray-200/80 bg-gray-50 px-6 py-12 dark:border-white/10 dark:bg-dark-950 md:px-12"
    >
      <div class="mx-auto max-w-5xl">
        <div
          class="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-8"
        >
          <div class="col-span-2 sm:col-span-3 lg:col-auto lg:max-w-[260px] lg:shrink-0">
            <div class="flex items-center gap-2.5">
              <span class="h-8 w-8 shrink-0 overflow-hidden rounded-control shadow-sm">
                <img
                  :src="siteLogo || '/logo.svg'"
                  alt="Logo"
                  class="h-full w-full object-contain"
                />
              </span>
              <span class="text-sm font-semibold text-gray-950 dark:text-white">{{
                siteName
              }}</span>
            </div>
            <p class="mt-4 text-xs text-gray-500 dark:text-dark-400">
              &copy; {{ currentYear }} {{ siteName }}. {{ t('home.footer.allRightsReserved') }}
            </p>
            <p
              v-for="(line, index) in footerTextLines"
              :key="index"
              class="mt-1 text-xs text-gray-400 dark:text-dark-500"
            >
              {{ line }}
            </p>
          </div>

          <div v-for="column in footerColumns" :key="column.title" class="lg:min-w-[140px]">
            <h3 class="text-sm font-semibold text-gray-950 dark:text-white">{{ column.title }}</h3>
            <ul class="mt-4 space-y-2.5">
              <li v-for="link in column.links" :key="link.label">
                <router-link
                  v-if="link.url.startsWith('/')"
                  :to="link.url"
                  class="text-xs text-gray-500 transition hover:text-gray-950 dark:text-dark-400 dark:hover:text-white"
                >
                  {{ link.label }}
                </router-link>
                <a
                  v-else
                  :href="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-xs text-gray-500 transition hover:text-gray-950 dark:text-dark-400 dark:hover:text-white"
                >
                  {{ link.label }}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useLocaleRefresh } from '@/composables/useLocaleRefresh'
import { vContentReveal } from '@/directives/contentReveal'
import { useRoute as useMotionRoute } from 'vue-router'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore, useAppStore } from '@/stores'
import { setLocale } from '@/i18n'
import { normalizeLocale } from '@/i18n/catalog'
import GoogleOneTap from '@/components/auth/GoogleOneTap.vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import ProviderIcon from '@/components/common/ProviderIcon.vue'
import ModelIcon from '@/components/common/ModelIcon.vue'
import Skeleton from '@/components/common/Skeleton.vue'
import Icon from '@/components/icons/Icon.vue'
import { getMarketplaceModels } from '@/api/marketplace'
import type { MarketplaceGroup, MarketplaceModel } from '@/api/marketplace.types'
import { sanitizeUrl } from '@/utils/url'
import { hasAcceptedLoginAgreement } from '@/utils/loginAgreement'
import { isGoogleOneTapEligible, isGoogleOneTapOriginSupported } from '@/utils/googleIdentity'
import { resolveProviderBrandKey } from '@/utils/providerBrand'

// HomeView.vue combines public site branding, optional administrator home content,
// and the built-in spatial landing page. Configured HTTP(S) values render in an
// iframe, while configured HTML renders directly while keeping Google One Tap
// active. The built-in view reuses the full-width AppHeader with its built-in
// language switcher, renders an interactive API console preview backed by the
// site's configured gateway endpoint, highlights platform architecture cards,
// and populates the model plaza preview from live public marketplace groups.
//
// Mounting synchronizes any supported lang query parameter before loading public
// settings and public marketplace models. Locale changes triggered from the
// header refresh localized public settings and marketplace records independently,
// and component teardown cancels any pending copy-confirmation timer.

// DemoModelKey identifies one selectable flagship model in the interactive console.
type DemoModelKey = 'claude' | 'openai' | 'gemini'

// DemoSdkKey identifies one selectable request format in the interactive console.
type DemoSdkKey = 'curl' | 'python' | 'ts'

// PlazaPlatformFilter identifies the active model plaza provider tab.
type PlazaPlatformFilter = 'all' | 'anthropic' | 'openai' | 'gemini'

// DemoModelMeta stores display metadata and gateway metrics for one console tab.
interface DemoModelMeta {
  key: DemoModelKey // Stable tab identifier.
  label: string // Displayed model tab label.
  brand: string // ProviderIcon brand lookup name.
  modelId: string // Model identifier placed in code snippets.
  endpoint: string // Protocol path shown for curl requests.
  ttft: string // Representative latency metric string.
  reply: string // Localized simulated gateway response summary.
}

// PlazaModelCard binds one live marketplace model to its group label, filter bucket, and formatted pricing.
interface PlazaModelCard {
  key: string // Unique Vue key combining group and model ID.
  model: MarketplaceModel // Live marketplace model entry.
  groupName: string // Serving group display name.
  platform: 'anthropic' | 'openai' | 'gemini' | 'other' // Normalized provider filter bucket.
  rateLabel: string | null // Formatted multiplier badge, or null when hidden.
  priceLeft: string // Primary pricing or capability summary.
  priceRight: string // Secondary output pricing or billing label.
}

// Shared router, translation, authentication, and application settings instances supply
// page navigation, localized copy, account state, and public configuration.
const motionRoute = useMotionRoute()
const { t, locale } = useI18n()
const authStore = useAuthStore()
const appStore = useAppStore()

// Interactive console and model plaza UI state own local tab selections and copy feedback.
const activeDemoModel = ref<DemoModelKey>('claude')
const activeDemoSdk = ref<DemoSdkKey>('curl')
const activePlatform = ref<PlazaPlatformFilter>('all')
const codeCopied = ref(false)
let copyFeedbackTimer: number | null = null

// Marketplace group loading state tracks the live public catalog shown in the model plaza section.
const marketplaceGroups = ref<MarketplaceGroup[]>([])
const homeMarketplaceLoading = ref(true)
const homeMarketplaceError = ref(false)

// Console SDK tabs and Bento protocol chips supply static metadata shared across locales.
const consoleSdks: Array<{ key: DemoSdkKey; label: string }> = [
  { key: 'curl', label: 'cURL' },
  { key: 'python', label: 'Python' },
  { key: 'ts', label: 'TypeScript' },
]
const bentoProtocolChips = [
  { label: 'Claude', brand: 'Claude' },
  { label: 'OpenAI', brand: 'OpenAI' },
  { label: 'Gemini', brand: 'Gemini' },
  { label: 'Antigravity', brand: 'Antigravity' },
]

// Branding reads injected or cached public settings, sanitizing logo and documentation
// URLs while preserving explicit title and subtitle overrides when configured.
const siteName = computed(() => appStore.siteName || 'TokenRouter')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.site_logo || appStore.siteLogo || '', {
    allowRelative: true,
    allowDataUrl: true,
  }),
)
const docUrl = computed(() =>
  sanitizeUrl(appStore.cachedPublicSettings?.doc_url || appStore.docUrl || ''),
)
const homeContent = computed(() => appStore.cachedPublicSettings?.home_content || '')
const hasCustomHeroTitle = computed(
  () => appStore.cachedPublicSettings?.site_text_overrides?.includes('site_title') === true,
)
const customHeroTitle = computed(() => appStore.cachedPublicSettings?.site_title || '')
const homeHeroSubtitle = computed(() =>
  appStore.cachedPublicSettings?.site_text_overrides?.includes('site_subtitle')
    ? appStore.cachedPublicSettings.site_subtitle || ''
    : t('home.spatial.heroSub'),
)

// apiBaseUrl resolves the primary public gateway URL for console code snippets, falling back
// to the active browser origin when no custom endpoint is configured.
const apiBaseUrl = computed(() => {
  const configured = appStore.cachedPublicSettings?.custom_endpoints?.[0]?.endpoint?.trim()
  if (configured) {
    const safeUrl = sanitizeUrl(configured)
    if (safeUrl) {
      return safeUrl.replace(/\/+$/, '')
    }
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '')
  }
  return 'https://api.example.com'
})

// Custom content uses the HTTP(S)-prefix check to choose an iframe; every other nonempty
// string renders directly through the administrator HTML branch.
const isHomeContentUrl = computed(() => {
  const content = homeContent.value.trim()
  return content.startsWith('http://') || content.startsWith('https://')
})

// Authentication and role determine the primary CTA destination independently of One Tap eligibility.
const isAuthenticated = computed(() => authStore.isAuthenticated)
const isAdmin = computed(() => authStore.isAdmin)
const dashboardPath = computed(() => (isAdmin.value ? '/admin/dashboard' : '/dashboard'))

// One Tap eligibility combines public settings, account state, login agreement acceptance,
// captcha configuration, client identity, and supported origin rules.
const googleOneTapClientID = computed(
  () => appStore.cachedPublicSettings?.google_oauth_client_id || '',
)
const googleOneTapEligible = computed(() => {
  const settings = appStore.cachedPublicSettings
  if (!settings) return false
  const agreementEnabled = settings.login_agreement_enabled === true
  return isGoogleOneTapEligible({
    publicSettingsLoaded: appStore.publicSettingsLoaded,
    isAuthenticated: isAuthenticated.value,
    oneTapEnabled: settings.google_one_tap_enabled === true,
    clientID: googleOneTapClientID.value,
    backendModeEnabled: settings.backend_mode_enabled,
    tencentCaptchaEnabled: settings.tencent_captcha_enabled === true,
    aliyunCaptchaEnabled: settings.aliyun_captcha_enabled === true,
    loginAgreementEnabled: agreementEnabled,
    loginAgreementAccepted:
      !agreementEnabled || hasAcceptedLoginAgreement(settings.login_agreement_revision || ''),
    originSupported: isGoogleOneTapOriginSupported(),
  })
})

// consoleModels supplies translated gateway summaries and protocol metadata for each demo tab.
const consoleModels = computed<DemoModelMeta[]>(() => [
  {
    key: 'claude',
    label: 'Opus 5.5',
    brand: 'Claude',
    modelId: 'claude-opus-5-5',
    endpoint: '/v1/messages',
    ttft: '132ms',
    reply: t('home.spatial.consoleReplyClaude'),
  },
  {
    key: 'openai',
    label: 'GPT-6.2-Astra',
    brand: 'OpenAI',
    modelId: 'gpt-6.2-astra',
    endpoint: '/v1/responses',
    ttft: '118ms',
    reply: t('home.spatial.consoleReplyOpenai'),
  },
  {
    key: 'gemini',
    label: 'Gemini 4 Carbon',
    brand: 'Gemini',
    modelId: 'gemini-4-carbon',
    endpoint: '/v1/chat/completions',
    ttft: '146ms',
    reply: t('home.spatial.consoleReplyGemini'),
  },
])

// activeDemoMeta returns the selected console model record, defaulting to the first tab.
const activeDemoMeta = computed<DemoModelMeta>(
  () =>
    consoleModels.value.find((item) => item.key === activeDemoModel.value) ||
    consoleModels.value[0],
)

// activeConsoleSnippet generates the runnable cURL, Python, or TypeScript example for the
// selected model using the resolved public gateway base URL.
const activeConsoleSnippet = computed(() => {
  const model = activeDemoMeta.value
  const base = apiBaseUrl.value
  if (activeDemoSdk.value === 'python') {
    return `from openai import OpenAI

client = OpenAI(
    base_url="${base}/v1",
    api_key="sk-••••••••",
)

resp = client.chat.completions.create(
    model="${model.modelId}",
    messages=[{"role": "user", "content": "Hello!"}],
)`
  }
  if (activeDemoSdk.value === 'ts') {
    return `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "${base}/v1",
  apiKey: "sk-••••••••",
});

const resp = await client.chat.completions.create({
  model: "${model.modelId}",
  messages: [{ role: "user", content: "Hello!" }],
});`
  }
  return `curl -X POST ${base}${model.endpoint} \\
  -H "Authorization: Bearer sk-••••••••" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${model.modelId}",
    "stream": true,
    "messages": [{ "role": "user", "content": "Hello!" }]
  }'`
})

// platformFilters maps provider tabs to translated filter labels for the model plaza header.
const platformFilters = computed<Array<{ key: PlazaPlatformFilter; label: string }>>(() => [
  { key: 'all', label: t('home.spatial.filterAll') },
  { key: 'anthropic', label: t('home.spatial.filterClaude') },
  { key: 'openai', label: t('home.spatial.filterOpenai') },
  { key: 'gemini', label: t('home.spatial.filterGemini') },
])

// allPlazaModels flattens sorted public marketplace groups into display cards with
// provider buckets and formatted unit pricing, preferring unique model identifiers first.
const allPlazaModels = computed<PlazaModelCard[]>(() => {
  const sortedGroups = [...marketplaceGroups.value].sort((left, right) => {
    const sortDiff = (left.sort_order ?? 0) - (right.sort_order ?? 0)
    if (sortDiff !== 0) {
      return sortDiff
    }
    return left.id - right.id
  })

  const currencySymbol = appStore.cachedPublicSettings?.balance_unit_symbol || '$'
  const cards: PlazaModelCard[] = []
  const seenModelIds = new Set<string>()

  for (const group of sortedGroups) {
    const groupBrandSource = group.display_brand?.trim() || group.name.trim()
    const rateLabel = formatRateMultiplier(group.rate_multiplier, group.hide_rate_multiplier)

    for (const model of group.models) {
      if (seenModelIds.has(model.id)) {
        continue
      }
      seenModelIds.add(model.id)
      const platform = classifyModelPlatform(model.id, groupBrandSource)
      const [priceLeft, priceRight] = formatModelPricePair(model, currencySymbol)
      cards.push({
        key: `${group.id}-${model.id}`,
        model,
        groupName: group.name,
        platform,
        rateLabel,
        priceLeft,
        priceRight,
      })
    }
  }

  return cards
})

// visiblePlazaModels filters the live catalog by active provider tab and caps the grid at 8 cards.
// In the all-providers view, models are interleaved across provider buckets so one large group
// does not crowd out other available ecosystems.
const visiblePlazaModels = computed<PlazaModelCard[]>(() => {
  const limit = 8
  if (activePlatform.value !== 'all') {
    return allPlazaModels.value
      .filter((item) => item.platform === activePlatform.value)
      .slice(0, limit)
  }

  const bucketOrder: Array<PlazaModelCard['platform']> = ['anthropic', 'openai', 'gemini', 'other']
  const buckets = new Map<PlazaModelCard['platform'], PlazaModelCard[]>(
    bucketOrder.map((key) => [key, []]),
  )
  for (const card of allPlazaModels.value) {
    buckets.get(card.platform)?.push(card)
  }

  const interleaved: PlazaModelCard[] = []
  let round = 0
  while (interleaved.length < limit) {
    let addedInRound = false
    for (const key of bucketOrder) {
      const candidate = buckets.get(key)?.[round]
      if (candidate) {
        interleaved.push(candidate)
        addedInRound = true
        if (interleaved.length >= limit) {
          break
        }
      }
    }
    if (!addedInRound) {
      break
    }
    round += 1
  }
  return interleaved
})

// Copyright year snapshot and footer columns preserve configured operator copy and fallback quick links.
const currentYear = computed(() => new Date().getFullYear())
const footerTextLines = computed<string[]>(() => {
  const raw = appStore.cachedPublicSettings?.footer_text || ''
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
})
const footerColumns = computed(() => {
  const configured = (appStore.cachedPublicSettings?.footer_links || [])
    .filter((group) => group.title && Array.isArray(group.links) && group.links.length > 0)
    .map((group) => ({
      title: group.title,
      links: group.links.filter((link) => link.label && link.url),
    }))
    .filter((group) => group.links.length > 0)

  // Configured link columns replace the built-in quick-link fallback once at least one valid column exists.
  if (configured.length > 0) {
    return configured
  }

  const quickLinks: Array<{
    label: string // Translated quick-link label.
    url: string // Internal route or sanitized documentation URL.
  }> = [
    { label: t('home.nav.models'), url: '/models' },
    { label: t('keyUsage.title'), url: '/key-usage' },
  ]
  if (docUrl.value) {
    quickLinks.push({ label: t('home.docs'), url: docUrl.value })
  }
  return [{ title: t('home.footer.quickLinks'), links: quickLinks }]
})

// classifyModelPlatform assigns a marketplace model to a provider filter bucket using its
// model ID prefix first, then the serving group's resolved brand key.
function classifyModelPlatform(
  modelId: string,
  groupBrandSource: string,
): PlazaModelCard['platform'] {
  const normalizedId = modelId.slice(modelId.lastIndexOf('/') + 1).toLowerCase()
  if (normalizedId.startsWith('claude')) {
    return 'anthropic'
  }
  if (/^(?:gpt|chatgpt|codex|dall-e|sora|whisper|o[134])(?:[-_.]|$)/.test(normalizedId)) {
    return 'openai'
  }
  if (/^(?:gemini|gemma|imagen|veo)/.test(normalizedId)) {
    return 'gemini'
  }
  const brandKey = resolveProviderBrandKey(groupBrandSource)
  if (brandKey === 'anthropic' || brandKey === 'openai') {
    return brandKey
  }
  if (brandKey === 'google') {
    return 'gemini'
  }
  return 'other'
}

// formatRateMultiplier formats a positive billing multiplier unless the group hides rate badges.
// Nonfinite, nonpositive, and hidden values return null so the card omits the badge.
function formatRateMultiplier(multiplier?: number, hidden?: boolean): string | null {
  if (hidden || typeof multiplier !== 'number' || !Number.isFinite(multiplier) || multiplier <= 0) {
    return null
  }
  const normalized = Number(multiplier.toFixed(3))
  return `${normalized}x`
}

// formatPerMillionPrice converts a per-token price into a compact per-million-token display label.
function formatPerMillionPrice(perToken: number, symbol: string): string {
  // Token pricing scales unit token rates by one million for readable public quotes.
  const perMillion = perToken * 1_000_000
  if (perMillion === 0) {
    return `${symbol}0`
  }
  const digits = perMillion >= 1 ? 2 : 3
  return `${symbol}${perMillion.toFixed(digits)}`
}

// formatModelPricePair builds the two footer labels for a model card based on its billing mode
// and available quote status, falling back to capability labels for non-token models.
function formatModelPricePair(model: MarketplaceModel, symbol: string): [string, string] {
  const pricing = model.pricing
  if (
    pricing?.pricing_mode === 'token' &&
    pricing.price_status === 'priced' &&
    typeof pricing.input_price_per_token === 'number' &&
    typeof pricing.output_price_per_token === 'number'
  ) {
    return [
      t('home.spatial.inputPrice', {
        price: formatPerMillionPrice(pricing.input_price_per_token, symbol),
      }),
      t('home.spatial.outputPrice', {
        price: formatPerMillionPrice(pricing.output_price_per_token, symbol),
      }),
    ]
  }
  if (pricing?.pricing_mode === 'image') {
    return [t('home.spatial.imageBilling'), t('home.spatial.usageBased')]
  }
  if (pricing?.pricing_mode === 'video') {
    return [t('home.spatial.videoBilling'), t('home.spatial.usageBased')]
  }
  return [t('home.providers.supported'), t('home.spatial.usageBased')]
}

// copyConsoleCode writes the active code snippet to the browser clipboard and briefly shows
// confirmation feedback. Clipboard rejections are suppressed because copying is optional.
async function copyConsoleCode() {
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    return
  }
  try {
    await navigator.clipboard.writeText(activeConsoleSnippet.value)
    codeCopied.value = true
    if (copyFeedbackTimer) {
      window.clearTimeout(copyFeedbackTimer)
    }
    copyFeedbackTimer = window.setTimeout(() => {
      codeCopied.value = false
      copyFeedbackTimer = null
    }, 1800)
  } catch {
    // Ignore clipboard permission failures so restricted browser contexts remain unaffected.
    codeCopied.value = false
  }
}

// syncLocaleFromQuery applies a supported lang query parameter to the active interface locale.
// Invalid or unchanged query values return without triggering a locale switch or settings reload.
async function syncLocaleFromQuery(rawLang: unknown) {
  const value = Array.isArray(rawLang) ? rawLang[0] : rawLang
  if (typeof value !== 'string') {
    return
  }
  const target = normalizeLocale(value)
  if (!target || target === locale.value) {
    return
  }
  await setLocale(target, false)
  await appStore.fetchPublicSettings(true)
}

// fetchHomeMarketplace loads public model groups for the model plaza preview.
// Failures clear stale groups and expose the unavailable message without blocking other sections.
async function fetchHomeMarketplace() {
  homeMarketplaceLoading.value = true
  homeMarketplaceError.value = false

  try {
    marketplaceGroups.value = await getMarketplaceModels()
  } catch (error) {
    // Clear stale groups and mark the catalog unavailable when the public request fails.
    console.error('Failed to load home marketplace models:', error)
    marketplaceGroups.value = []
    homeMarketplaceError.value = true
  } finally {
    homeMarketplaceLoading.value = false
  }
}

// Watch query-based language links so external or custom-HTML language links switch locale live.
watch(
  () => motionRoute?.query?.lang,
  (rawLang) => {
    void syncLocaleFromQuery(rawLang)
  },
)

// Initialize auth, optional query-driven locale, public settings, and default marketplace catalog.
onMounted(async () => {
  authStore.checkAuth()
  await syncLocaleFromQuery(motionRoute?.query?.lang)

  if (!appStore.publicSettingsLoaded) {
    try {
      await appStore.fetchPublicSettings()
    } catch (error) {
      // Continue with available settings after logging the failed refresh so the page still renders.
      console.error('Failed to load public settings:', error)
    }
  }

  if (!homeContent.value) {
    await fetchHomeMarketplace()
  }
})

// Clear any active copy-confirmation timeout when the landing page unmounts.
onUnmounted(() => {
  if (copyFeedbackTimer) {
    window.clearTimeout(copyFeedbackTimer)
    copyFeedbackTimer = null
  }
})

// Locale switches refresh localized public settings and public marketplace records together.
useLocaleRefresh(async () => {
  await appStore.fetchPublicSettings(true)
  if (!homeContent.value) {
    await fetchHomeMarketplace()
  }
})
</script>

<style scoped>
/* Highlight gradient on the second hero headline line. */
.home-hero-gradient {
  background: linear-gradient(90deg, #0071e3 0%, #5e5ce6 52%, #ec4899 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* Soft iridescent halo positioned behind the interactive console stage. */
.home-prism-aura {
  position: absolute;
  inset: -14px;
  border-radius: var(--radius-dialog);
  background: conic-gradient(
    from 120deg at 50% 50%,
    rgba(0, 113, 227, 0.36),
    rgba(94, 92, 230, 0.34),
    rgba(236, 72, 153, 0.28),
    rgba(16, 185, 129, 0.24),
    rgba(0, 113, 227, 0.36)
  );
  filter: blur(44px);
}

/* Ambient top-right accent glow inside the dark protocol gateway Bento card. */
.home-bento-glow {
  position: absolute;
  top: -80px;
  right: -80px;
  width: 240px;
  height: 240px;
  border-radius: 9999px;
  background: rgba(0, 113, 227, 0.24);
  filter: blur(56px);
}
</style>
