import { describe, expect, it } from "vitest";
import {
  validateExtensionsToml,
  validateGitmodules,
  validateLicense,
  validateManifest,
  validateExtensionIdsNotChanged,
  assertVersionNotDecreased,
  validateGitmodulesLocations,
} from "./validation.js";
import {
  readApache2License,
  readBsd0ClauseLicense,
  readBsd2ClauseLicense,
  readBsd3ClauseLicense,
  readCcBy4License,
  readGplV3License,
  readLgplV3License,
  readMitLicense,
  readOtherLicense,
  readUnlicense,
  readZlibLicense,
} from "./test-licenses/utilities.js";

describe("validateManifest", () => {
  describe("given a valid manifest", () => {
    it("does not throw", () => {
      const validManifest = {
        name: "My Cool Language Server",
        version: "1.0.0",
        authors: ["Me <me@example.com>"],
        description: "This extension is very cool",
        repository: "https://github.com/zed-extensions/my-extension",
      };

      expect(() => validateManifest(validManifest)).not.toThrow();
    });
  });

  describe('when the name starts with "Zed"', () => {
    it("throws a validation error", () => {
      expect(() =>
        validateManifest({ name: "Zed Something" }),
      ).toThrowErrorMatchingInlineSnapshot(
        `[Error: Extension names should not start with "Zed ", as they are all Zed extensions: "Zed Something".]`,
      );
    });
  });

  describe('when the name ends with " Zed"', () => {
    it("throws a validation error", () => {
      expect(() =>
        validateManifest({ name: "Something Zed" }),
      ).toThrowErrorMatchingInlineSnapshot(
        `[Error: Extension names should not end with " Zed", as they are all Zed extensions: "Something Zed".]`,
      );
    });
  });

  describe('when the name contains the word "extension"', () => {
    it("throws a validation error", () => {
      expect(() =>
        validateManifest({ name: "Something Extension" }),
      ).toThrowErrorMatchingInlineSnapshot(
        `[Error: Extension names should not include the word "extension", as they are all Zed extensions: "Something Extension".]`,
      );
    });
  });
});

describe("validateExtensionsToml", () => {
  describe("when `extensions.toml` only contains extensions with valid IDs and entries", () => {
    it.each(["my-cool-language", "base16"])(
      'does not throw for "%s"',
      (extensionId) => {
        const extensionsToml = {
          [extensionId]: {
            submodule: "https://github.com/zed-extensions/my-extension",
            version: "0.1.0",
          },
        };

        expect(() => validateExtensionsToml(extensionsToml)).not.toThrow();
      },
    );
  });

  it.each(["0.0.0", "0.1.0", "1.2.3", "10.20.30", "2025.8.0"])(
    'accepts a strict SemVer version "%s"',
    (version) => {
      expect(() =>
        validateExtensionsToml({
          "my-cool-language": {
            submodule: "extensions/my-cool-language",
            version,
          },
        }),
      ).not.toThrow();
    },
  );

  it.each([
    "not-a-version",
    "1",
    "1.2",
    "1.2.3.4",
    "v1.2.3",
    "V1.2.3",
    "=1.2.3",
    "1.2.3-alpha",
    "1.2.3-rc.1",
    "1.2.3+build.1",
    "1.2.3-alpha+build.1",
    "01.2.3",
    "1.02.3",
    "1.2.03",
    "-1.2.3",
    "+1.2.3",
    "1.2.x",
    " 1.2.3",
    "1.2.3 ",
    "1.2.3\n",
    "1.2.3\r\n",
    "1.2.3\t",
    "1. 2.3",
    "9007199254740992.0.0",
  ])("rejects a nonconforming version %j", (version) => {
    expect(() =>
      validateExtensionsToml({
        "my-cool-language": {
          submodule: "extensions/my-cool-language",
          version,
        },
      }),
    ).toThrowError(
      `Invalid version "${version}" for extension "my-cool-language". Expected a SemVer version in the form "major.minor.patch" with no leading zeroes, prefixes, suffixes, or whitespace.`,
    );
  });

  it.each([
    { version: 123 },
    { version: true },
    { version: ["1.2.3"] },
    { version: { major: 1, minor: 2, patch: 3 } },
  ])("rejects a non-string version $version", ({ version }) => {
    expect(() =>
      validateExtensionsToml({
        "my-cool-language": {
          submodule: "extensions/my-cool-language",
          version,
        },
      }),
    ).toThrowError("Invalid version");
  });

  describe("when `extensions.toml` contains an extension ID with invalid characters", () => {
    it.each(["BadExtension", "bad_extension"])(
      'throws a validation error for "%s"',
      (extensionId) => {
        const extensionsToml = {
          [extensionId]: {},
        };

        expect(() => validateExtensionsToml(extensionsToml)).toThrowError(
          `Extension IDs must only consist of lowercase letters, numbers, and hyphens ('-'): "${extensionId}".`,
        );
      },
    );
  });

  describe("when `extensions.toml` contains an extension ID containing `extension`", () => {
    it.each(["bad-extension", "rusty-extension-theme"])(
      'throws a validation error for "%s"',
      (extensionId) => {
        const extensionsToml = {
          [extensionId]: {},
        };

        expect(() => validateExtensionsToml(extensionsToml)).toThrowError(
          `Extension IDs should not include "extension", as they are all Zed extensions: "${extensionId}".`,
        );
      },
    );
  });

  describe("when `extensions.toml` contains an entry with missing submodule", () => {
    it('does not throw for "%s"', () => {
      const extensionsToml = {
        "my-cool-language": {
          version: "0.1.0",
        },
      };

      expect(() => validateExtensionsToml(extensionsToml)).toThrowError(
        `Missing required field "submodule" or "version" for extension "my-cool-language"`,
      );
    });
  });

  describe("when `extensions.toml` contains an entry with missing version", () => {
    it('does not throw for "%s"', () => {
      const extensionsToml = {
        "my-cool-language": {
          submodule: "https://github.com/zed-extensions/my-extension",
        },
      };

      expect(() => validateExtensionsToml(extensionsToml)).toThrowError(
        `Missing required field "submodule" or "version" for extension "my-cool-language"`,
      );
    });
  });
});

describe("validateGitmodules", () => {
  describe("when an entry contains a non-HTTPS URL", () => {
    it("throws a validation error", () => {
      const gitmodules = {
        "extensions/my-extension": {
          path: "extensions/my-extension",
          url: "git@github.com:me/my-extension.git",
        },
      };

      expect(() =>
        validateGitmodules(gitmodules),
      ).toThrowErrorMatchingInlineSnapshot(
        `[Error: Submodules must use "https://" scheme.]`,
      );
    });
  });
});

describe("validateLicense", () => {
  it("throws when no license file is present", () => {
    const licenseCandidates =
      /** @type {Array<{name: string, content: string}>} */ ([]);

    expect(() => validateLicense(licenseCandidates))
      .toThrowErrorMatchingInlineSnapshot(`
        [Error: No license was found.
        Extension repositories must have a valid license:
          - 0BSD
          - Apache 2.0
          - BSD 2-Clause
          - BSD 3-Clause
          - CC BY 4.0
          - GNU GPLv3
          - GNU LGPLv3
          - MIT
          - Unlicense
          - zlib
        See: https://zed.dev/docs/extensions/developing-extensions#extension-license-requirements]
      `);
  });

  it("throws when incorrect license contents are found (not a recognized license)", () => {
    const licenseCandidates = [
      { name: "LICENSE.txt", content: readOtherLicense() },
      { name: "LICENSE.md", content: readOtherLicense() },
    ];

    expect(() => validateLicense(licenseCandidates))
      .toThrowErrorMatchingInlineSnapshot(`
        [Error: No valid license found in the following files: "LICENSE.txt", "LICENSE.md".
        Extension repositories must have a valid license:
          - 0BSD
          - Apache 2.0
          - BSD 2-Clause
          - BSD 3-Clause
          - CC BY 4.0
          - GNU GPLv3
          - GNU LGPLv3
          - MIT
          - Unlicense
          - zlib
        See: https://zed.dev/docs/extensions/developing-extensions#extension-license-requirements]
      `);
  });

  it("does not throw when 0BSD license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readBsd0ClauseLicense() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when Apache 2.0 license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readApache2License() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when BSD 2-Clause license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readBsd2ClauseLicense() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when BSD 3-Clause license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readBsd3ClauseLicense() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when GPL v3 license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readGplV3License() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when LGPL v3 license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readLgplV3License() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when MIT license is present", () => {
    const licenseCandidates = [{ name: "LICENSE", content: readMitLicense() }];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when zlib license is present", () => {
    const licenseCandidates = [{ name: "LICENSE", content: readZlibLicense() }];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when Unlicense is present", () => {
    const licenseCandidates = [{ name: "LICENSE", content: readUnlicense() }];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });

  it("does not throw when CC BY 4.0 license is present", () => {
    const licenseCandidates = [
      { name: "LICENSE", content: readCcBy4License() },
    ];

    expect(() => validateLicense(licenseCandidates)).not.toThrow();
  });
});

describe("assertVersionNotDecreased", () => {
  it("does not throw when versions are equal", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.0", "1.0.0"),
    ).not.toThrow();
  });

  it("does not throw when patch is bumped", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.1", "1.0.0"),
    ).not.toThrow();
  });

  it("does not throw when minor is bumped", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.1.0", "1.0.0"),
    ).not.toThrow();
  });

  it("does not throw when major is bumped", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "2.0.0", "1.0.0"),
    ).not.toThrow();
  });

  it("does not throw when major is bumped and minor/patch reset", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "2.0.0", "1.5.3"),
    ).not.toThrow();
  });

  it("throws when patch version decreases", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.0", "1.0.1"),
    ).toThrowErrorMatchingInlineSnapshot(
      `[Error: Version for extension "my-ext" must not decrease: 1.0.1 -> 1.0.0]`,
    );
  });

  it("throws when minor version decreases", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.0", "1.1.0"),
    ).toThrowErrorMatchingInlineSnapshot(
      `[Error: Version for extension "my-ext" must not decrease: 1.1.0 -> 1.0.0]`,
    );
  });

  it("throws when major version decreases", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.0", "2.0.0"),
    ).toThrowErrorMatchingInlineSnapshot(
      `[Error: Version for extension "my-ext" must not decrease: 2.0.0 -> 1.0.0]`,
    );
  });

  it("throws when minor decreases even if patch is higher", () => {
    expect(() =>
      assertVersionNotDecreased("my-ext", "1.0.9", "1.1.0"),
    ).toThrowErrorMatchingInlineSnapshot(
      `[Error: Version for extension "my-ext" must not decrease: 1.1.0 -> 1.0.9]`,
    );
  });

  it("includes the extension ID in the error message", () => {
    expect(() =>
      assertVersionNotDecreased("cool-theme", "0.1.0", "0.2.0"),
    ).toThrowError('"cool-theme"');
  });
});

describe("validateExtensionIdsNotChanged", () => {
  describe("when only additions or only removals occur", () => {
    it("does not throw when extensions are identical", () => {
      const currentExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
      };

      const previousExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).not.toThrow();
    });

    it("does not throw when only adding extensions", () => {
      const currentExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
        "new-extension": {
          submodule: "extensions/new-extension",
          version: "1.0.0",
        },
      };

      const previousExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).not.toThrow();
    });

    it("does not throw when only removing extensions", () => {
      const currentExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
      };

      const previousExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
        "removed-extension": {
          submodule: "extensions/removed-extension",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).not.toThrow();
    });

    it("does not throw when versions change but IDs remain the same", () => {
      const currentExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "2.0.0",
        },
      };

      const previousExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).not.toThrow();
    });
  });

  describe("when both additions and removals occur", () => {
    it("throws when IDs are both added and removed", () => {
      const currentExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
        "new-extension": {
          submodule: "extensions/new-extension",
          version: "1.0.0",
        },
      };

      const previousExtensionsToml = {
        "my-extension": {
          submodule: "extensions/my-extension",
          version: "1.0.0",
        },
        "old-extension": {
          submodule: "extensions/old-extension",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).toThrowErrorMatchingInlineSnapshot(`
        [Error: Extension IDs must not change between versions.
        1 ID(s) were removed: old-extension
        1 ID(s) were added: new-extension

        If you need to rename an extension, update the display name in the extension's manifest instead.]
      `);
    });

    it("throws when multiple IDs are both added and removed", () => {
      const currentExtensionsToml = {
        "unchanged-extension": {
          submodule: "extensions/unchanged-extension",
          version: "1.0.0",
        },
        "new-extension-1": {
          submodule: "extensions/new-extension-1",
          version: "1.0.0",
        },
        "new-extension-2": {
          submodule: "extensions/new-extension-2",
          version: "1.0.0",
        },
      };

      const previousExtensionsToml = {
        "unchanged-extension": {
          submodule: "extensions/unchanged-extension",
          version: "1.0.0",
        },
        "old-extension-1": {
          submodule: "extensions/old-extension-1",
          version: "1.0.0",
        },
        "old-extension-2": {
          submodule: "extensions/old-extension-2",
          version: "1.0.0",
        },
      };

      expect(() =>
        validateExtensionIdsNotChanged(
          currentExtensionsToml,
          previousExtensionsToml,
        ),
      ).toThrowErrorMatchingInlineSnapshot(`
        [Error: Extension IDs must not change between versions.
        2 ID(s) were removed: old-extension-1, old-extension-2
        2 ID(s) were added: new-extension-1, new-extension-2

        If you need to rename an extension, update the display name in the extension's manifest instead.]
      `);
    });
  });
});

describe("validateGitmodulesLocations", () => {
  it("does not throw for valid submodule configuration", () => {
    const extensionsToml = {
      "my-extension": {
        submodule: "extensions/my-extension",
        version: "1.0.0",
      },
    };
    const gitmodules = {
      "extensions/my-extension": { path: "extensions/my-extension" },
    };
    expect(() =>
      validateGitmodulesLocations(extensionsToml, gitmodules),
    ).not.toThrow();
  });

  it("throws when submodule is missing in gitmodules", () => {
    const extensionsToml = {
      "my-extension": {
        submodule: "extensions/my-extension",
        version: "1.0.0",
      },
    };
    expect(() => validateGitmodulesLocations(extensionsToml, {})).toThrowError(
      'Could not find submodule "extensions/my-extension" for extension ID "my-extension".',
    );
  });

  it("throws when submodule name does not match expected name", () => {
    const extensionsToml = {
      "my-extension": { submodule: "extensions/wrong-name", version: "1.0.0" },
    };
    const gitmodules = {
      "extensions/wrong-name": { path: "extensions/wrong-name" },
    };
    expect(() =>
      validateGitmodulesLocations(extensionsToml, gitmodules),
    ).toThrowError(
      "Submodule name extensions/wrong-name does not match expected name.",
    );
  });

  it("throws when name and path do not match", () => {
    const extensionsToml = {
      "my-extension": {
        submodule: "extensions/my-extension",
        version: "1.0.0",
      },
    };
    const gitmodules = {
      "extensions/my-extension": { path: "extensions/wrong-path" },
    };
    expect(() =>
      validateGitmodulesLocations(extensionsToml, gitmodules),
    ).toThrowError(
      "Name and path do not match for submodule extensions/my-extension.",
    );
  });
});
