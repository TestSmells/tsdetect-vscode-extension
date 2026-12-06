# Bundled tsDetect engine

`tsdetect.jar` is based on a build of
[TestSmells/TestSmellDetector](https://github.com/TestSmells/TestSmellDetector)
at commit `e89ce1a28d56db314d159e8957591aef6002173d`.

The base JAR was built as the Maven `jar-with-dependencies` artifact using Java 11.
The bundled JAR replaces only the Dependent Test analyzer and its inner classes.
The patch adapts the
[Eclipse detector fix](https://github.com/TestSmells/tsdetect-eclipse-plugin/blob/f4066c913baa65dba664e79ba13946c6933a9c35/documentation/srs-exceptions.md#L49-L89)
to this engine version: match direct calls to other recognized tests by name and
mark the calling method as a finding. The patched source is in
`java/engine-patches/DependentTest.java`.

To rebuild the patched JAR, use Node.js, a JDK 11 or newer, and the `zip` CLI on
PATH. From the repository root, export the original JAR and write the rebuilt
JAR to a separate path:

```sh
patch_dir="$(mktemp -d)"
git show 641ffe68f031362a215f403926ecf0ef9f0e8871:detector/tsdetect.jar > "$patch_dir/base.jar"
node scripts/rebuild-dependent-test-engine.js "$patch_dir/base.jar" "$patch_dir/tsdetect.jar"
```

The script verifies the base JAR's SHA-256 before compiling and patching. After
installing the rebuilt JAR in `detector/`, run `npm run compile` and
`npm run test:dependent-test` to verify the fix.

The detector is licensed separately under GNU GPL version 3; see `LICENSE` in
this directory. Review the GPL source-distribution requirements before publishing
or distributing an extension package that contains this JAR.

`tsdetect-locations.jar` is the extension's small integration bridge. It calls
the bundled detector API, maps engine-confirmed method and class names to
JavaParser declaration ranges, and returns those findings to the TypeScript
adapter. Its source is kept in `java/LocationBridge.java`.
