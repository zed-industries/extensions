import { describe, expect, it } from "vitest";
import {
  hasLicenseFileName,
  isApache2License,
  isBsd0ClauseLicense,
  isBsd2ClauseLicense,
  isBsd3ClauseLicense,
  isCcBy4License,
  isGplV3License,
  isLgplV3License,
  isMitLicense,
  isUnlicense,
  isZlibLicense,
} from "./license.js";
import {
  readApache2License,
  readBsd0ClauseLicense,
  readBsd2ClauseLicense,
  readBsd3ClauseAlternativeLicense,
  readBsd3ClauseLicense,
  readCcBy4License,
  readGplV3License,
  readLgplV3License,
  readLicenseFile,
  readMitLicense,
  readOtherLicense,
  readUnlicense,
  readZlibLicense,
} from "./test-licenses/utilities.js";

describe("hasLicenseFileName", () => {
  it("returns true for various license names", () => {
    const validLicenseFileNames = [
      // Generic (no extension)
      "LICENSE",
      "LICENCE",
      "license",
      "licence",
      // Generic with .txt extension
      "LICENSE.txt",
      "LICENCE.txt",
      "license.txt",
      "licence.txt",
      // Generic with .md extension
      "LICENSE.md",
      "LICENCE.md",
      "license.md",
      "licence.md",
      // Apache 2.0
      "LICENSE-APACHE",
      "LICENCE-APACHE",
      "license-apache",
      "licence-apache",
      // BSD 3 Clause
      "LICENSE-BSD",
      "LICENCE-BSD",
      "license-bsd",
      "licence-bsd",
      // GNU GPLv3
      "LICENSE-GPL",
      "LICENCE-GPL",
      "license-gpl",
      "licence-gpl",
      // MIT
      "LICENSE-MIT",
      "LICENCE-MIT",
      "license-mit",
      "licence-mit",
    ];

    validLicenseFileNames.forEach((fileName) => {
      expect(hasLicenseFileName(fileName)).toBe(true);
    });
  });

  it("returns false for non-license files", () => {
    expect(hasLicenseFileName("README.md")).toBe(false);
    expect(hasLicenseFileName("Cargo.toml")).toBe(false);
  });
});

describe("isApache2License", () => {
  it("returns true for valid Apache 2.0 license text", () => {
    expect(isApache2License(readApache2License())).toBe(true);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isApache2License(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isApache2License(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isApache2License(readGplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isApache2License(readMitLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isApache2License(readOtherLicense())).toBe(false);
  });
});

describe("isBsd0ClauseLicense", () => {
  it("returns true for valid 0BSD license text", () => {
    expect(isBsd0ClauseLicense(readBsd0ClauseLicense())).toBe(true);
  });

  it("returns true for 0BSD license text using smart quotes", () => {
    const license = readBsd0ClauseLicense().replace('"AS IS"', "“AS IS”");
    expect(isBsd0ClauseLicense(license)).toBe(true);
  });

  it("returns true for 0BSD license text without a copyright header", () => {
    const license = readBsd0ClauseLicense().replace(
      /^.*?Permission to use/i,
      "Permission to use",
    );
    expect(isBsd0ClauseLicense(license)).toBe(true);
  });

  it("returns false for ISC license text", () => {
    const iscLicense = readBsd0ClauseLicense().replace(
      "is hereby granted.",
      "is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.",
    );
    expect(isBsd0ClauseLicense(iscLicense)).toBe(false);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isBsd0ClauseLicense(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isBsd0ClauseLicense(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isBsd0ClauseLicense(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for CC BY 4.0 license text", () => {
    expect(isBsd0ClauseLicense(readCcBy4License())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isBsd0ClauseLicense(readGplV3License())).toBe(false);
  });

  it("returns false for LGPL V3 license text", () => {
    expect(isBsd0ClauseLicense(readLgplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isBsd0ClauseLicense(readMitLicense())).toBe(false);
  });

  it("returns false for Unlicense text", () => {
    expect(isBsd0ClauseLicense(readUnlicense())).toBe(false);
  });

  it("returns false for zlib license text", () => {
    expect(isBsd0ClauseLicense(readZlibLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isBsd0ClauseLicense(readOtherLicense())).toBe(false);
  });
});

describe("isBsd2ClauseLicense", () => {
  it("returns true for BSD 2-Clause license text using smart quotes", () => {
    const license = readBsd2ClauseLicense().replace('"AS IS"', "“AS IS”");
    expect(isBsd2ClauseLicense(license)).toBe(true);
    expect(isBsd3ClauseLicense(license)).toBe(false);
  });

  it("returns true for valid BSD 2-Clause license text", () => {
    expect(isBsd2ClauseLicense(readBsd2ClauseLicense())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isBsd2ClauseLicense(readApache2License())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isBsd2ClauseLicense(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause alternative license text", () => {
    expect(isBsd2ClauseLicense(readBsd3ClauseAlternativeLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isBsd2ClauseLicense(readGplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isBsd2ClauseLicense(readMitLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isBsd2ClauseLicense(readOtherLicense())).toBe(false);
  });
});

describe("isBsd3ClauseLicense", () => {
  it("returns true for BSD 3-Clause license text using smart quotes", () => {
    const license = readBsd3ClauseLicense().replace('"AS IS"', "“AS IS”");
    expect(isBsd3ClauseLicense(license)).toBe(true);
    expect(isBsd2ClauseLicense(license)).toBe(false);
  });

  it("returns true for valid BSD 3-Clause license text", () => {
    expect(isBsd3ClauseLicense(readBsd3ClauseLicense())).toBe(true);
  });

  it("returns true for valid BSD 3-Clause alternative license text", () => {
    expect(isBsd3ClauseLicense(readBsd3ClauseAlternativeLicense())).toBe(true);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isBsd3ClauseLicense(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isBsd3ClauseLicense(readApache2License())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isBsd3ClauseLicense(readGplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isBsd3ClauseLicense(readMitLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isBsd3ClauseLicense(readOtherLicense())).toBe(false);
  });
});

describe("isGPLv3License", () => {
  it("returns true for valid GNU GPLv3 license text", () => {
    expect(isGplV3License(readGplV3License())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isGplV3License(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isGplV3License(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isGplV3License(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isGplV3License(readMitLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isGplV3License(readOtherLicense())).toBe(false);
  });
});

describe("isMitLicense", () => {
  it("returns true for valid MIT license text", () => {
    expect(isMitLicense(readMitLicense())).toBe(true);
  });

  it("returns true for valid MIT license text using smart quotes", () => {
    expect(
      isMitLicense(readLicenseFile("test-mit-license-with-smart-quotes")),
    ).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isMitLicense(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isMitLicense(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isMitLicense(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isMitLicense(readGplV3License())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isMitLicense(readOtherLicense())).toBe(false);
  });
});

describe("isZlibLicense", () => {
  it("returns true for valid zlib license text", () => {
    expect(isZlibLicense(readZlibLicense())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isZlibLicense(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isZlibLicense(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isZlibLicense(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isZlibLicense(readGplV3License())).toBe(false);
  });

  it("returns false for LGPL V3 license text", () => {
    expect(isZlibLicense(readLgplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isZlibLicense(readMitLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isZlibLicense(readOtherLicense())).toBe(false);
  });
});

describe("isLgplV3License", () => {
  it("returns true for valid LGPL V3 license text", () => {
    expect(isLgplV3License(readLgplV3License())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isLgplV3License(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isLgplV3License(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isLgplV3License(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isLgplV3License(readGplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isLgplV3License(readMitLicense())).toBe(false);
  });

  it("returns false for zlib license text", () => {
    expect(isLgplV3License(readZlibLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isLgplV3License(readOtherLicense())).toBe(false);
  });
});

describe("isUnlicense", () => {
  it("returns true for valid Unlicense text", () => {
    expect(isUnlicense(readUnlicense())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isUnlicense(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isUnlicense(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isUnlicense(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for CC BY 4.0 license text", () => {
    expect(isUnlicense(readCcBy4License())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isUnlicense(readGplV3License())).toBe(false);
  });

  it("returns false for LGPL V3 license text", () => {
    expect(isUnlicense(readLgplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isUnlicense(readMitLicense())).toBe(false);
  });

  it("returns false for zlib license text", () => {
    expect(isUnlicense(readZlibLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isUnlicense(readOtherLicense())).toBe(false);
  });
});

describe("isCcBy4License", () => {
  it("returns true for valid CC BY 4.0 license text", () => {
    expect(isCcBy4License(readCcBy4License())).toBe(true);
  });

  it("returns false for Apache 2.0 license text", () => {
    expect(isCcBy4License(readApache2License())).toBe(false);
  });

  it("returns false for BSD 2-Clause license text", () => {
    expect(isCcBy4License(readBsd2ClauseLicense())).toBe(false);
  });

  it("returns false for BSD 3-Clause license text", () => {
    expect(isCcBy4License(readBsd3ClauseLicense())).toBe(false);
  });

  it("returns false for GPL V3 license text", () => {
    expect(isCcBy4License(readGplV3License())).toBe(false);
  });

  it("returns false for LGPL V3 license text", () => {
    expect(isCcBy4License(readLgplV3License())).toBe(false);
  });

  it("returns false for MIT license text", () => {
    expect(isCcBy4License(readMitLicense())).toBe(false);
  });

  it("returns false for Unlicense text", () => {
    expect(isCcBy4License(readUnlicense())).toBe(false);
  });

  it("returns false for zlib license text", () => {
    expect(isCcBy4License(readZlibLicense())).toBe(false);
  });

  it("returns false for other license text", () => {
    expect(isCcBy4License(readOtherLicense())).toBe(false);
  });
});
