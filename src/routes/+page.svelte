<script lang="ts">
	// Constants and Configuration
	const title = '培根是條狗 | @bacon4dog';
	const author = '@bacon4dog';
	const description =
		'培根是條狗，是一位過著狗一般血汗生活的軟體工程師。雖然職稱是後端工程師，但他實際包辦了從前端開發、後端架構、系統部署、雲端維運到測試自動化的一條龍開發。每個專案的開發週期都短得驚人，需求天天改，系統也經常重寫。面對各種任務與需求變更，「收到」始終是他的標準回覆。名字的由來是因為他天天被煎烤得跟培根一樣，但好在高溫持續煎烤後的培根特別香，就如同他交付的每個專案一樣，總是香氣四溢。';
	const keywords = '培根是條狗, bacon4dog, 軟體工程師, 前端工程師, 後端工程師, 全端工程師';
</script>

<!-- Meta Tags Section -->
<svelte:head>
	<title>{title}</title>
	<meta charset="utf-8" />
	<meta name="language" content="zh-TW" />
	<meta name="author" content={author} />
	<meta name="robots" content="index, follow" />
	<meta name="description" content={description} />
	<meta name="keywords" content={keywords} />
	<link rel="canonical" href="https://bacon4dog.dev" />
	<link rel="publisher" href="https://github.com/bacon4dog" />
	<meta property="og:url" content="https://bacon4dog.dev" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:author" content="https://github.com/bacon4dog" />
	<meta property="og:publisher" content="https://github.com/bacon4dog" />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
</svelte:head>

<main>
	<a href="https://blog.bacon4dog.dev" aria-label="前往培根是條狗的部落格" class="lxgw-wenkai-tc">
		<span class="handle" aria-hidden="true">@bacon4dog</span>
		<span class="name" aria-hidden="true">培根是條狗</span>
	</a>
</main>

<svg class="filters" aria-hidden="true">
	<defs>
		<filter id="threshold">
			<feColorMatrix
				in="SourceGraphic"
				type="matrix"
				values="1 0 0 0 0
          0 1 0 0 0
          0 0 1 0 0
          0 0 0 255 -140"
			/>
		</filter>
	</defs>
</svg>

<style>
	main {
		display: grid;
		min-height: 100vh;
		min-height: 100svh;
		place-items: center;
	}

	a {
		display: grid;
		place-items: center;
		line-height: 1.2;
		color: white;
		filter: url(#threshold) blur(0.6px);
		cursor: default;
		user-select: none;
	}

	span {
		grid-area: 1 / 1;
		white-space: nowrap;
	}

	.handle {
		font-size: clamp(2.75rem, 6vw, 60pt);
	}

	.name {
		font-size: clamp(3.5rem, 8vw, 80pt);
		opacity: 0;
		pointer-events: none;
	}

	.filters {
		position: absolute;
		width: 0;
		height: 0;
	}

	@media (prefers-reduced-motion: no-preference) {
		.handle {
			animation: morph-handle 8s linear infinite;
		}

		.name {
			animation: morph-name 8s linear infinite;
		}
	}

	@keyframes morph-handle {
		0%,
		45%,
		100% {
			filter: blur(0);
			opacity: 1;
		}
		50%,
		95% {
			filter: blur(8px);
			opacity: 0.76;
		}
		55%,
		90% {
			filter: blur(32px);
			opacity: 0;
		}
	}

	@keyframes morph-name {
		0%,
		45%,
		100% {
			filter: blur(32px);
			opacity: 0;
		}
		50%,
		95% {
			filter: blur(8px);
			opacity: 0.76;
		}
		55%,
		90% {
			filter: blur(0);
			opacity: 1;
		}
	}
</style>
