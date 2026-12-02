import type { SoundName } from "../game/game";
import { Music } from "./music";
import { type MusicName, soundToPlay, soundVolumeFor } from "./rules";
import { Sfx } from "./sfx";

/** Sound and music of the game, silent until the first user gesture allows the audio context. */
export class GameAudio {
  private readonly sfx: Sfx;
  private readonly music_: Music;

  /** Aborting `signal` closes the audio context for good. */
  constructor(
    sounds: Record<SoundName, Uint8Array>,
    signal?: AbortSignal,
    base = import.meta.env.BASE_URL,
  ) {
    const ctx = new AudioContext();
    this.sfx = new Sfx(ctx, sounds);
    this.music_ = new Music(ctx, base, (channels) => this.sfx.setModuleChannels(channels));

    let unlocked = false;
    const unlock = () => {
      unlocked = true;
      void ctx.resume();
    };
    window.addEventListener("keydown", unlock, { signal });
    window.addEventListener("pointerdown", unlock, { signal });
    // The game stands still in a hidden tab: the music waits with it.
    document.addEventListener(
      "visibilitychange",
      () => {
        if (!unlocked) return;
        void (document.hidden ? ctx.suspend() : ctx.resume());
      },
      { signal },
    );
    signal?.addEventListener("abort", () => void ctx.close());
  }

  playMusic(name: MusicName): void {
    this.music_.play(name);
  }

  get music(): MusicName | null {
    return this.music_.current;
  }

  get musicOrder(): number | null {
    return this.music_.order;
  }

  /** The music volume, which the sounds follow. */
  setVolume(musicVolume: number): void {
    this.music_.setVolume(musicVolume);
    this.sfx.setVolume(soundVolumeFor(musicVolume));
  }

  /** To call after each tick, with the sounds that tick started. */
  playSounds(sounds: readonly SoundName[]): void {
    const sound = soundToPlay(sounds);
    if (sound) this.sfx.play(sound);
  }
}
