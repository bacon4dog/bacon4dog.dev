<script lang="ts">
	import BladeGlass from './BladeGlass.svelte';

	// Constants and Configuration
	const title = '培根是條狗 | @bacon4dog';
	const author = '@bacon4dog';
	const description =
		'培根是條狗，是一位過著狗一般血汗生活的軟體工程師。雖然職稱是後端工程師，但他實際包辦了從前端開發、後端架構、系統部署、雲端維運到測試自動化的一條龍開發。每個專案的開發週期都短得驚人，需求天天改，系統也經常重寫。面對各種任務與需求變更，「收到」始終是他的標準回覆。名字的由來是因為他天天被煎烤得跟培根一樣，但好在高溫持續煎烤後的培根特別香，就如同他交付的每個專案一樣，總是香氣四溢。';
	const keywords = '培根是條狗, bacon4dog, 軟體工程師, 前端工程師, 後端工程師, 全端工程師';
</script>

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
	<div class="blade" aria-hidden="true"></div>
	<a href="https://blog.bacon4dog.dev" aria-label="前往培根是條狗的部落格" class="lxgw-wenkai-tc">
		<span class="logo" aria-hidden="true">
			<span class="handle">@bacon4dog</span>
			<span class="name">培根是條狗</span>
		</span>
	</a>
	<BladeGlass />
</main>

<style>
	main {
		--loop: 8s;
		position: relative;
		display: grid;
		min-height: 100vh;
		min-height: 100svh;
		overflow: clip;
		place-items: center;
		background: #030405;
		touch-action: manipulation;
	}

	a {
		--jump: clamp(17px, 4vw, 33px);
		z-index: 1;
		color: #f0f0ec;
		cursor: default;
		user-select: none;
	}

	a:focus-visible {
		outline: 1px solid #a8c8db;
		outline-offset: 5px;
	}

	.logo {
		display: grid;
		place-items: center;
		line-height: 1.24;
	}

	.handle,
	.name {
		grid-area: 1 / 1;
		white-space: nowrap;
	}

	.handle {
		font-size: clamp(2rem, 11.3vw, 5rem);
	}

	.name {
		font-size: clamp(2.35rem, 14vw, 6.25rem);
		opacity: 0;
	}

	.blade {
		display: none;
		position: absolute;
		inset: 0;
		place-items: center;
		pointer-events: none;
	}

	.blade::before,
	.blade::after {
		content: '';
		grid-area: 1 / 1;
		opacity: 0;
	}

	.blade::before {
		width: 125vmax;
		height: clamp(80px, 20vh, 190px);
		background: radial-gradient(ellipse, #799db045, #40617c18 42%, transparent 71%);
	}

	.blade::after {
		width: 120vmax;
		height: 2px;
		background: linear-gradient(
			90deg,
			transparent 7%,
			#8fb4cf 28%,
			#fff6de 50%,
			#8fb4cf 72%,
			transparent 93%
		);
		box-shadow: 0 0 14px #9bc6edb0;
	}

	@media (prefers-reduced-motion: no-preference) {
		a {
			animation: bounce var(--loop) infinite;
		}

		.handle {
			animation: cut-handle var(--loop) infinite;
		}

		.name {
			animation: cut-name var(--loop) infinite;
		}

		.blade {
			display: grid;
		}

		.blade::before {
			animation: steel-glow var(--loop) infinite;
		}

		.blade::after {
			animation: blade-edge var(--loop) infinite;
		}
	}

	@keyframes bounce {
		6.25%,
		18.75%,
		31.25%,
		56.25%,
		68.75%,
		81.25%,
		93.75% {
			transform: translateY(calc(-1 * var(--jump)));
			animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
		}
		0%,
		12.5%,
		25%,
		37.5%,
		49%,
		62.5%,
		75%,
		87.5%,
		100% {
			transform: translateY(0);
			animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
		}
		43%,
		44.875% {
			transform: translateY(calc(-1.55 * var(--jump)));
			animation-timing-function: cubic-bezier(0.74, 0, 1, 1);
		}
	}

	@keyframes cut-handle {
		0%,
		46%,
		100% {
			clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
			transform: none;
			filter: blur(0);
			opacity: 1;
		}
		49% {
			clip-path: polygon(0 58%, 100% 26%, 100% 100%, 0 100%);
			transform: translate(-8%, 6%) skewX(-10deg);
			filter: blur(2px);
			opacity: 0.8;
		}
		54%,
		92% {
			clip-path: polygon(0 100%, 100% 100%, 100% 100%, 0 100%);
			transform: translate(-16%, 12%);
			filter: blur(5px);
			opacity: 0;
		}
	}

	@keyframes cut-name {
		0%,
		46%,
		100% {
			clip-path: polygon(0 0, 100% 0, 100% 0, 0 0);
			transform: translate(13%, -9%);
			filter: blur(5px);
			opacity: 0;
		}
		49% {
			clip-path: polygon(0 0, 100% 0, 100% 26%, 0 58%);
			transform: translate(7%, -4%) skewX(-10deg);
			filter: blur(1px);
			opacity: 0.76;
		}
		54%,
		92% {
			clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%);
			transform: none;
			filter: blur(0);
			opacity: 1;
		}
	}

	@keyframes blade-edge {
		0%,
		46%,
		57%,
		92%,
		100% {
			opacity: 0;
		}
		47% {
			opacity: 0;
			transform: rotate(-15deg) scaleX(0.05);
		}
		49% {
			opacity: 0.98;
			transform: rotate(-15deg) scaleX(1);
		}
		55% {
			opacity: 0;
			transform: translateY(16px) rotate(-15deg) scaleX(1.05);
		}
		93% {
			opacity: 0;
			transform: rotate(13deg) scaleX(0.1);
		}
		95% {
			opacity: 0.63;
			transform: rotate(13deg) scaleX(0.92);
		}
		99% {
			opacity: 0;
			transform: translateY(-10px) rotate(13deg) scaleX(1);
		}
	}

	@keyframes steel-glow {
		0%,
		42%,
		63%,
		92%,
		100% {
			opacity: 0;
		}
		47% {
			opacity: 0.34;
			transform: rotate(-15deg) scale(0.46, 0.3);
		}
		50% {
			opacity: 0.94;
			transform: rotate(-15deg) scale(1, 0.9);
		}
		56% {
			opacity: 0.36;
			transform: rotate(-15deg) scale(1.15, 1.4);
		}
		95% {
			opacity: 0.42;
			transform: rotate(13deg) scale(0.84, 0.75);
		}
	}
</style>
