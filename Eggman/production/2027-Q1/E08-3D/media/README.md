# E08 · Restore the master

All 13 numbered files in this folder form one 42-second H.264/AAC movie. The first 12 pieces are 6,000,000 bytes each. Part 013 contains the remaining 4,210,834 bytes. Keep them in order. No transcoding or video editor is needed.

From the episode directory run

```sh
python3 media/restore.py --verify-only
python3 media/restore.py
```

The second command writes `E08-Sonic-Needs-You-to-Slow-Down.mp4` next to this folder. Both commands check every part, the total length and the combined SHA-256 digest. Existing files are preserved. To write into a different existing directory, use `--output-dir PATH`.

The restored master contains **76,210,834 bytes**. Its SHA-256 is `3642be4f453644ea681396f7bdb095ae0a45f46837e3d8320c08f3fcf91a903d`. From this folder, `sha256sum -c SHA256SUMS` also checks the manifest and restoration utility.

## Reuse the set for a later episode

Keep the episode source folder structure. From its root run `bash build.sh` to verify the renderer. Duplicate the `zones/E08` directory with a new episode name. In the copy, adjust the camera and shot list in `scene.mjs`, choose a location ID from `../index.mjs`, and replace the aircraft-specific prop and runway logic as needed. Use the original pack's `createZone` helper, pass the frame number divided by 60 to `seek` and call `shadows` before drawing. Render individual frames with `node render.mjs 0,60,120` from the copied episode directory. Change the duration, shot boundaries, output names and all E08-specific contact checks before producing a different story. Keep each episode's private voice and audio session separate.
