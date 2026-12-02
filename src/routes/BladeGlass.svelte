<script lang="ts">
	import { onMount } from 'svelte';

	type Point = { x: number; y: number };
	type Cut = Point & {
		angle: number;
		length: number;
		at: number;
		move: CutMove;
		power: number;
		edge: Path2D;
		sparks: { x: number; y: number; speed: number; life: number }[];
	};
	type CutMove = {
		form:
			| 'slash'
			| 'crescent'
			| 'cross'
			| 'thrust'
			| 'hook'
			| 'spin'
			| 'ribbon'
			| 'flurry'
			| 'fork'
			| 'cleaver'
			| 'sickle'
			| 'twin'
			| 'saw'
			| 'fan';
		angle: number;
		reverse: boolean;
		length: number;
		curve: number;
		width: number;
		sweepTime: number;
		glowTime: number;
	};
	type Shard = {
		vertices: [Point, Point, Point];
		center: Point;
		spin: number;
		drift: number;
		glint: number;
	};
	type Break = { origin: Point; reach: number; shards: Shard[]; at: number };
	type Hold = Point & { pointer: number; at: number };

	const chargeWindow = 1400;
	const chargeDelay = 175;
	const fullChargeTime = 940;
	const chargeAt = (age: number) =>
		Math.max(0, Math.min(1, (age - chargeDelay) / (fullChargeTime - chargeDelay)));
	const cutLifetime = 1500;
	const breakLifetime = 1500;
	const crackTravelTime = 155;
	const between = (min: number, max: number) => min + Math.random() * (max - min);

	const cutMoves: CutMove[] = [
		{
			form: 'slash',
			angle: 1.05,
			reverse: false,
			length: 0.38,
			curve: 0.055,
			width: 0.2,
			sweepTime: 95,
			glowTime: 340
		},
		{
			form: 'crescent',
			angle: 0.36,
			reverse: true,
			length: 0.52,
			curve: 0.48,
			width: 0.64,
			sweepTime: 170,
			glowTime: 440
		},
		{
			form: 'cross',
			angle: 0.65,
			reverse: false,
			length: 0.48,
			curve: 0.08,
			width: 0.29,
			sweepTime: 115,
			glowTime: 435
		},
		{
			form: 'thrust',
			angle: 0.1,
			reverse: false,
			length: 0.63,
			curve: 0.075,
			width: 0.45,
			sweepTime: 80,
			glowTime: 380
		},
		{
			form: 'hook',
			angle: 0.94,
			reverse: true,
			length: 0.43,
			curve: 0.32,
			width: 0.42,
			sweepTime: 155,
			glowTime: 480
		},
		{
			form: 'spin',
			angle: 0.27,
			reverse: false,
			length: 0.5,
			curve: 0.22,
			width: 0.44,
			sweepTime: 225,
			glowTime: 525
		},
		{
			form: 'ribbon',
			angle: 0.19,
			reverse: true,
			length: 0.68,
			curve: 0.28,
			width: 0.46,
			sweepTime: 213,
			glowTime: 570
		},
		{
			form: 'flurry',
			angle: 0.77,
			reverse: true,
			length: 0.44,
			curve: 0.12,
			width: 0.25,
			sweepTime: 78,
			glowTime: 385
		},
		{
			form: 'fork',
			angle: 1.13,
			reverse: false,
			length: 0.57,
			curve: 0.27,
			width: 0.58,
			sweepTime: 155,
			glowTime: 480
		},
		{
			form: 'cleaver',
			angle: 1.43,
			reverse: true,
			length: 0.51,
			curve: 0.2,
			width: 0.7,
			sweepTime: 100,
			glowTime: 405
		},
		{
			form: 'sickle',
			angle: 0.2,
			reverse: false,
			length: 0.47,
			curve: 0.36,
			width: 0.68,
			sweepTime: 175,
			glowTime: 490
		},
		{
			form: 'twin',
			angle: 0.96,
			reverse: false,
			length: 0.57,
			curve: 0.075,
			width: 0.39,
			sweepTime: 110,
			glowTime: 420
		},
		{
			form: 'saw',
			angle: 0.47,
			reverse: true,
			length: 0.6,
			curve: 0.15,
			width: 0.5,
			sweepTime: 135,
			glowTime: 490
		},
		{
			form: 'fan',
			angle: 0.12,
			reverse: false,
			length: 0.55,
			curve: 0.21,
			width: 0.42,
			sweepTime: 140,
			glowTime: 470
		}
	];

	let canvas: HTMLCanvasElement;

	function fracture(origin: Point, width: number, height: number, at: number): Break {
		const reach = Math.hypot(
			Math.max(origin.x, width - origin.x),
			Math.max(origin.y, height - origin.y)
		);
		const radius = reach * 1.4;
		const rayCount = 16;
		const rotation = between(0, Math.PI);
		const angles = Array.from({ length: rayCount }, (_, index) => {
			return rotation + ((index + between(-0.28, 0.28)) * Math.PI * 2) / rayCount;
		});
		const rings = [0.1, 0.24, 0.46, 0.72, 1].map((ring) =>
			angles.map((angle) => {
				const length = radius * ring * between(0.77, 1.18);
				return { x: origin.x + Math.cos(angle) * length, y: origin.y + Math.sin(angle) * length };
			})
		);
		const shards: Shard[] = [];

		function addShard(vertices: Shard['vertices']) {
			const center = {
				x: vertices.reduce((sum, point) => sum + point.x, 0) / 3,
				y: vertices.reduce((sum, point) => sum + point.y, 0) / 3
			};
			shards.push({
				vertices,
				center,
				spin: between(-0.85, 0.85),
				drift: between(0.26, 0.9),
				glint: Math.random()
			});
		}

		for (let ray = 0; ray < rayCount; ray++) {
			const next = (ray + 1) % rayCount;
			addShard([origin, rings[0][ray], rings[0][next]]);
			for (let ring = 1; ring < rings.length; ring++) {
				const a = rings[ring - 1][ray];
				const b = rings[ring - 1][next];
				const c = rings[ring][ray];
				const d = rings[ring][next];
				addShard([a, c, b]);
				addShard([b, c, d]);
			}
		}

		return { origin, reach, shards, at };
	}

	function createEdge(length: number, move: CutMove) {
		const half = length * 0.5;
		const bend = length * move.curve;
		const thickness = bend * move.width;

		const path = new Path2D();
		switch (move.form) {
			case 'thrust':
				path.moveTo(-half, 0);
				path.lineTo(half * 0.45, -thickness);
				path.lineTo(half, 0);
				path.lineTo(half * 0.45, thickness * 0.65);
				break;
			case 'hook':
				path.moveTo(-half, bend * 0.58);
				path.bezierCurveTo(-half * 0.83, -bend, half * 1.25, -bend * 0.93, half * 0.7, bend * 0.2);
				path.bezierCurveTo(half, -bend * 0.65, -half * 0.62, -bend * 0.72, -half, bend * 0.58);
				break;
			case 'ribbon':
				path.moveTo(-half, bend * 0.75);
				path.bezierCurveTo(-half * 0.45, -bend * 1.3, half * 0.3, bend * 0.67, half, -bend * 0.84);
				path.bezierCurveTo(
					half * 0.47,
					bend * 1.05,
					-half * 0.35,
					-bend * 1.05 + thickness,
					-half,
					bend * 0.75
				);
				break;
			case 'fork':
				path.moveTo(-half, 0);
				path.quadraticCurveTo(half * 0.28, -thickness, half, -bend * 0.84);
				path.quadraticCurveTo(half * 0.78, -thickness * 0.17, half * 0.36, 0);
				path.quadraticCurveTo(half * 0.73, thickness * 0.13, half, bend * 0.62);
				path.quadraticCurveTo(half * 0.18, thickness, -half, 0);
				break;
			case 'cleaver':
				path.moveTo(-half, bend * 0.3);
				path.bezierCurveTo(-half * 0.55, -bend * 0.94, half * 0.5, -bend, half, -bend * 0.48);
				path.lineTo(half * 0.81, bend * 0.48);
				path.quadraticCurveTo(-half * 0.03, bend * 0.66, -half, bend * 0.3);
				break;
			case 'sickle':
				path.moveTo(-half, bend * 0.04);
				path.bezierCurveTo(-half * 0.96, bend * 1.34, half * 1.02, bend * 1.15, half * 0.71, -bend);
				path.bezierCurveTo(half * 0.49, bend * 0.58, -half * 0.68, bend * 0.82, -half, bend * 0.04);
				break;
			case 'saw':
				path.moveTo(-half, bend * 0.13);
				for (let tooth = 1; tooth < 9; tooth++) {
					const progress = tooth / 9;
					const taper = Math.sin(progress * Math.PI);
					path.lineTo(length * (progress - 0.5), -bend * taper * (tooth % 2 ? 1 : 0.36));
				}
				path.lineTo(half, 0);
				path.quadraticCurveTo(-half * 0.13, thickness, -half, bend * 0.13);
				break;
			case 'spin':
				path.ellipse(0, 0, half, bend, 0, 0.05, Math.PI * 1.86);
				path.ellipse(half * 0.07, 0, half * 0.93, bend - thickness, 0, Math.PI * 1.86, 0.05, true);
				break;
			default:
				path.moveTo(-half, bend * 0.48);
				path.quadraticCurveTo(-length * 0.12, -bend, half, 0);
				path.quadraticCurveTo(-length * 0.12, -bend + thickness, -half, bend * 0.48);
		}
		path.closePath();
		return path;
	}

	function drawEdge(ctx: CanvasRenderingContext2D, cut: Cut, age: number) {
		const { length, move } = cut;
		const progress = Math.min(1, age / move.sweepTime);
		const edge = length * (0.42 + 0.58 * (1 - (1 - progress) ** 2));
		const bend = length * move.curve;
		const flare = (1 - Math.min(age / move.glowTime, 1)) ** 1.35;
		const fade = Math.max(0, 1 - age / cutLifetime) ** 1.8;

		ctx.save();
		ctx.beginPath();
		ctx.rect(-length * 0.5, -bend * 1.5, edge, bend * 3);
		ctx.clip();

		const steel = ctx.createLinearGradient(-length / 2, 0, edge - length / 2, 0);
		steel.addColorStop(0, 'transparent');
		steel.addColorStop(0.34, `rgba(112, 169, 203, ${0.56 * flare})`);
		steel.addColorStop(0.68, `rgba(218, 241, 253, ${0.92 * flare})`);
		steel.addColorStop(0.86, `rgba(255, 239, 201, ${0.75 * flare})`);
		steel.addColorStop(1, 'transparent');
		ctx.fillStyle = steel;
		ctx.fill(cut.edge);
		if (age < 240) {
			ctx.save();
			ctx.strokeStyle = steel;
			ctx.shadowColor = '#b1dcff';
			ctx.shadowBlur = 13 * flare * (0.7 + cut.power * 0.7);
			ctx.lineWidth = 2.9;
			ctx.stroke(cut.edge);
			ctx.restore();
		}

		ctx.strokeStyle = steel;
		ctx.lineWidth = move.form === 'thrust' ? 2.4 : 1.5;
		ctx.stroke(cut.edge);
		ctx.strokeStyle = `rgba(188, 211, 225, ${fade * 0.32})`;
		ctx.lineWidth = 0.65;
		ctx.stroke(cut.edge);
		ctx.restore();
	}

	function drawCut(ctx: CanvasRenderingContext2D, cut: Cut, now: number) {
		const age = Math.max(0, now - cut.at);
		ctx.save();
		ctx.translate(cut.x, cut.y);
		ctx.rotate(cut.angle);
		if (cut.move.reverse) ctx.scale(-1, 1);

		drawEdge(ctx, cut, age);
		if (cut.move.form === 'flurry') {
			for (let step = 1; step <= 2; step++) {
				const delay = step * 64;
				if (age < delay) continue;
				ctx.save();
				ctx.translate(step * cut.length * 0.065, step * cut.length * 0.1);
				ctx.rotate(-step * 0.14);
				ctx.scale(1 - step * 0.13, 1);
				drawEdge(ctx, cut, age - delay);
				ctx.restore();
			}
		}
		if (cut.move.form === 'twin' && age >= 34) {
			ctx.save();
			ctx.translate(-cut.length * 0.09, cut.length * 0.12);
			ctx.scale(0.9, -0.9);
			drawEdge(ctx, cut, age - 34);
			ctx.restore();
		}
		if (cut.move.form === 'fan') {
			for (const direction of [-1, 1]) {
				const delay = direction < 0 ? 32 : 70;
				if (age < delay) continue;
				ctx.save();
				ctx.translate(cut.length * 0.17, direction * cut.length * 0.09);
				ctx.rotate(direction * 0.37);
				ctx.scale(0.81, 0.72);
				drawEdge(ctx, cut, age - delay);
				ctx.restore();
			}
		}
		if ((cut.move.form === 'cross' || cut.power >= 0.65) && age >= 90) {
			ctx.save();
			ctx.rotate(1.15);
			ctx.scale(-0.89, 0.89);
			drawEdge(ctx, cut, age - 90);
			ctx.restore();
		}

		for (const spark of cut.sparks) {
			const progress = Math.min(age / spark.life, 1);
			if (progress === 1) continue;
			const x = spark.x + progress * spark.speed;
			const y = spark.y + progress * spark.speed * 0.3 + progress ** 2 * 18;
			ctx.strokeStyle = `rgba(255, 213, 145, ${(1 - progress) * 0.88})`;
			ctx.beginPath();
			ctx.moveTo(x, y);
			ctx.lineTo(x - spark.speed * 0.11, y - 2.5);
			ctx.stroke();
		}
		ctx.restore();
	}

	function drawCharge(ctx: CanvasRenderingContext2D, hold: Hold, now: number) {
		const age = now - hold.at;
		const power = chargeAt(age);
		if (power === 0) return;

		const readyAge = Math.max(0, age - fullChargeTime);
		const tremor = power === 1 ? Math.min(1, readyAge / 68) : 0;
		const radius = 14 + power * 37 + Math.sin(readyAge * 0.047) * tremor * 1.5;
		ctx.save();
		ctx.translate(
			hold.x + tremor * (Math.sin(readyAge * 0.077) * 1.8 + Math.sin(readyAge * 0.113) * 0.7),
			hold.y + tremor * Math.cos(readyAge * 0.091) * 1.6
		);
		const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 2.7);
		glow.addColorStop(0, `rgba(255, 224, 166, ${power * 0.51})`);
		glow.addColorStop(0.28, `rgba(160, 192, 211, ${power * 0.2})`);
		glow.addColorStop(1, 'transparent');
		ctx.fillStyle = glow;
		ctx.fillRect(-radius * 2.7, -radius * 2.7, radius * 5.4, radius * 5.4);

		ctx.beginPath();
		ctx.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + power * Math.PI * 2);
		ctx.strokeStyle = `rgba(255, 229, 181, ${0.25 + power * 0.7})`;
		ctx.lineWidth = 1.3 + power;
		ctx.stroke();

		if (tremor > 0) {
			ctx.strokeStyle = `rgba(246, 194, 118, ${0.18 + tremor * (0.1 + Math.sin(readyAge * 0.041) * 0.065)})`;
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.arc(0, 0, radius + 6, readyAge * 0.003, readyAge * 0.003 + Math.PI * 1.58);
			ctx.stroke();
		}

		for (let index = 0; index < 14; index++) {
			const phase = (age / (380 + (index % 4) * 55) + index * 0.387) % 1;
			const angle = index * 2.4 + phase * 0.55;
			const distance = (1 - phase) * radius * 2.6 + 5;
			const trail = 6 + power * 16;
			ctx.beginPath();
			ctx.moveTo(Math.cos(angle) * distance, Math.sin(angle) * distance);
			ctx.lineTo(Math.cos(angle) * (distance + trail), Math.sin(angle) * (distance + trail));
			ctx.strokeStyle = `rgba(255, 215, 145, ${Math.sin(phase * Math.PI) * power})`;
			ctx.lineWidth = 0.8 + (index % 3) * 0.34;
			ctx.stroke();
		}
		ctx.restore();
	}

	function drawBreak(ctx: CanvasRenderingContext2D, glass: Break, now: number) {
		const age = Math.max(0, now - glass.at);
		const crackProgress = Math.min(1, age / crackTravelTime);
		const separation = Math.max(0, (age - crackTravelTime) / (breakLifetime - crackTravelTime));
		const fade = Math.pow(Math.max(0, 1 - age / breakLifetime), 1.65);
		const shock = Math.max(0, 1 - age / 185);

		ctx.save();
		if (crackProgress < 1) {
			const spread = 1 - (1 - crackProgress) ** 1.45;
			ctx.beginPath();
			ctx.arc(glass.origin.x, glass.origin.y, glass.reach * spread, 0, Math.PI * 2);
			ctx.clip();
		}

		for (const shard of glass.shards) {
			const { center, vertices, spin, drift, glint } = shard;
			const x = (center.x - glass.origin.x) * separation * drift;
			const y = (center.y - glass.origin.y) * separation * drift + separation ** 2 * 170;
			ctx.save();
			ctx.translate(center.x + x, center.y + y);
			ctx.rotate(spin * separation);
			ctx.beginPath();
			ctx.moveTo(vertices[0].x - center.x, vertices[0].y - center.y);
			ctx.lineTo(vertices[1].x - center.x, vertices[1].y - center.y);
			ctx.lineTo(vertices[2].x - center.x, vertices[2].y - center.y);
			ctx.closePath();
			ctx.fillStyle = `rgba(106, 153, 184, ${fade * (0.018 + glint * 0.16) + shock * 0.055})`;
			ctx.fill();
			ctx.strokeStyle = `rgba(221, 238, 249, ${fade * (0.18 + glint * 0.41) + shock * 0.17})`;
			ctx.lineWidth = 0.55 + glint * 0.8;
			ctx.stroke();
			ctx.restore();
		}
		ctx.restore();
	}

	onMount(() => {
		const parent = canvas.parentElement;
		const context = canvas.getContext('2d');
		if (!parent || !context) return;
		const scene: HTMLElement = parent;
		const ctx: CanvasRenderingContext2D = context;

		const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
		let width = 0;
		let height = 0;
		let pixelRatio = 1;
		let frame = 0;
		let cuts: Cut[] = [];
		let glass: Break | undefined;
		let hold: Hold | undefined;
		let moveBag: CutMove[] = [];
		let previousMove: CutMove | undefined;
		let shake: Animation | undefined;

		function drawMove() {
			if (moveBag.length === 0) moveBag = [...cutMoves];
			const options = moveBag.filter((move) => move !== previousMove);
			const move = options[Math.floor(Math.random() * options.length)];
			moveBag = moveBag.filter((option) => option !== move);
			previousMove = move;
			return move;
		}

		function shakeScene(strength: number) {
			shake?.cancel();
			shake = scene.animate(
				[
					{ translate: '0 0', scale: 1 },
					{ translate: `${-strength}px ${strength * 0.4}px`, scale: 1.025, offset: 0.2 },
					{ translate: `${strength * 0.58}px ${-strength * 0.26}px`, scale: 1.02, offset: 0.43 },
					{ translate: `${-strength * 0.24}px 0`, scale: 1.008, offset: 0.68 },
					{ translate: '0 0', scale: 1 }
				],
				{ duration: strength > 6 ? 290 : 190, easing: 'ease-out' }
			);
		}

		function measure() {
			width = scene.clientWidth;
			height = scene.clientHeight;
			if (!width || !height) return;

			// Bound the backing surface on high-resolution and high-density screens.
			const pixelBudget = 4_000_000;
			pixelRatio = Math.min(
				window.devicePixelRatio || 1,
				2,
				Math.sqrt(pixelBudget / (width * height))
			);
			const backingWidth = Math.max(1, Math.floor(width * pixelRatio));
			const backingHeight = Math.max(1, Math.floor(height * pixelRatio));
			if (canvas.width !== backingWidth) canvas.width = backingWidth;
			if (canvas.height !== backingHeight) canvas.height = backingHeight;
		}

		function paint(now: number) {
			ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
			ctx.clearRect(0, 0, width, height);
			cuts = cuts.filter((cut) => now - cut.at < cutLifetime);
			if (glass && now - glass.at >= breakLifetime) glass = undefined;
			for (const cut of cuts) drawCut(ctx, cut, now);
			if (glass) drawBreak(ctx, glass, now);
			if (hold) drawCharge(ctx, hold, now);
			frame = cuts.length || glass || hold ? requestAnimationFrame(paint) : 0;
		}

		function beginHold(event: PointerEvent) {
			if (preference.matches || !width || !height || !event.isPrimary || event.button !== 0) return;
			if (event.target instanceof Element && event.target.closest('a')) return;

			const bounds = scene.getBoundingClientRect();
			hold = {
				pointer: event.pointerId,
				x: ((event.clientX - bounds.left) / bounds.width) * width,
				y: ((event.clientY - bounds.top) / bounds.height) * height,
				at: performance.now()
			};
			if (!frame) frame = requestAnimationFrame(paint);
		}

		function release(event: PointerEvent) {
			if (!hold || hold.pointer !== event.pointerId) return;
			const { x, y, at } = hold;
			hold = undefined;

			const now = performance.now();
			const power = chargeAt(now - at);
			const combo = cuts.filter((cut) => now - cut.at <= chargeWindow).length;
			const breaksGlass = combo + Math.floor(power * 4) >= 4;

			const profile = drawMove();
			const move = {
				...profile,
				reverse: Math.random() < 0.72 ? profile.reverse : !profile.reverse,
				curve: profile.curve * between(0.82, 1.22) + power * 0.035,
				width: Math.min(0.88, profile.width + power * 0.23),
				sweepTime: profile.sweepTime + power * 35,
				glowTime: profile.glowTime + power * 230
			};
			const length = Math.min(
				Math.hypot(width, height) * 0.86,
				720 + power * 460,
				Math.max(140, width * move.length * between(0.82, 1.22)) * (1 + power * 0.88)
			);
			const sparkCount =
				(move.form === 'spin' ||
				move.form === 'cross' ||
				move.form === 'flurry' ||
				move.form === 'fan' ||
				breaksGlass
					? 19
					: 9) + Math.round(power * 24);
			const sparks = Array.from({ length: sparkCount }, () => ({
				x: length * between(-0.27, 0.36),
				y: length * between(-move.curve * 0.5, move.curve * 0.14),
				speed: between(26, (breaksGlass ? 155 : 110) + power * 145),
				life: between(180, move.glowTime)
			}));
			const angle = profile.angle * (Math.random() < 0.5 ? -1 : 1) + between(-0.24, 0.24);
			cuts = [
				...cuts.slice(-7),
				{
					x,
					y,
					at: now,
					angle,
					length,
					move,
					power,
					edge: createEdge(length, move),
					sparks
				}
			];

			if (breaksGlass && !glass) {
				shakeScene(power === 1 ? 12 : 8);
				glass = fracture({ x, y }, width, height, now);
			}
			if (!frame) frame = requestAnimationFrame(paint);
		}

		function cancelHold(event?: PointerEvent) {
			if (!event || event.pointerId === hold?.pointer) hold = undefined;
		}

		function onBlur() {
			cancelHold();
		}

		function stopMotion() {
			cancelAnimationFrame(frame);
			frame = 0;
			cuts = [];
			glass = undefined;
			cancelHold();
			shake?.cancel();
			ctx.clearRect(0, 0, width, height);
		}

		const resize = new ResizeObserver(measure);
		measure();
		resize.observe(scene);
		scene.addEventListener('pointerdown', beginHold);
		window.addEventListener('pointerup', release);
		window.addEventListener('pointercancel', cancelHold);
		window.addEventListener('blur', onBlur);
		preference.addEventListener('change', stopMotion);
		return () => {
			stopMotion();
			resize.disconnect();
			scene.removeEventListener('pointerdown', beginHold);
			window.removeEventListener('pointerup', release);
			window.removeEventListener('pointercancel', cancelHold);
			window.removeEventListener('blur', onBlur);
			preference.removeEventListener('change', stopMotion);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		z-index: 2;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
