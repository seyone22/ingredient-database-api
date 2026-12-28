import crypto, { X509Certificate } from "node:crypto";

/**
 * Official Google Android Hardware Attestation Root CA certificates
 * (from https://developer.android.com/privacy-and-security/security-key-attestation).
 */
const GOOGLE_ATTESTATION_ROOT_PEMS = [
  // RSA-4096 (2022–2042)
  `-----BEGIN CERTIFICATE-----
MIIFHDCCAwSgAwIBAgIJAPHBcqaZ6vUdMA0GCSqGSIb3DQEBCwUAMBsxGTAXBgNV
BAUTEGY5MjAwOWU4NTNiNmIwNDUwHhcNMjIwMzIwMTgwNzQ4WhcNNDIwMzE1MTgw
NzQ4WjAbMRkwFwYDVQQFExBmOTIwMDllODUzYjZiMDQ1MIICIjANBgkqhkiG9w0B
AQEFAAOCAg8AMIICCgKCAgEAr7bHgiuxpwHsK7Qui8xUFmOr75gvMsd/dTEDDJdS
Sxtf6An7xyqpRR90PL2abxM1dEqlXnf2tqw1Ne4Xwl5jlRfdnJLmN0pTy/4lj4/7
tv0Sk3iiKkypnEUtR6WfMgH0QZfKHM1+di+y9TFRtv6y//0rb+T+W8a9nsNL/ggj
nar86461qO0rOs2cXjp3kOG1FEJ5MVmFmBGtnrKpa73XpXyTqRxB/M0n1n/W9nGq
C4FSYa04T6N5RIZGBN2z2MT5IKGbFlbC8UrW0DxW7AYImQQcHtGl/m00QLVWutHQ
oVJYnFPlXTcHYvASLu+RhhsbDmxMgJJ0mcDpvsC4PjvB+TxywElgS70vE0XmLD+O
JtvsBslHZvPBKCOdT0MS+tgSOIfga+z1Z1g7+DVagf7quvmag8jfPioyKvxnK/Eg
sTUVi2ghzq8wm27ud/mIM7AY2qEORR8Go3TVB4HzWQgpZrt3i5MIlCaY504LzSRi
igHCzAPlHws+W0rB5N+er5/2pJKnfBSDiCiFAVtCLOZ7gLiMm0jhO2B6tUXHI/+M
RPjy02i59lINMRRev56GKtcd9qO/0kUJWdZTdA2XoS82ixPvZtXQpUpuL12ab+9E
aDK8Z4RHJYYfCT3Q5vNAXaiWQ+8PTWm2QgBR/bkwSWc+NpUFgNPN9PvQi8WEg5Um
AGMCAwEAAaNjMGEwHQYDVR0OBBYEFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMB8GA1Ud
IwQYMBaAFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMA8GA1UdEwEB/wQFMAMBAf8wDgYD
VR0PAQH/BAQDAgIEMA0GCSqGSIb3DQEBCwUAA4ICAQB8cMqTllHc8U+qCrOlg3H7
174lmaCsbo/bJ0C17JEgMLb4kvrqsXZs01U3mB/qABg/1t5Pd5AORHARs1hhqGIC
W/nKMav574f9rZN4PC2ZlufGXb7sIdJpGiO9ctRhiLuYuly10JccUZGEHpHSYM2G
tkgYbZba6lsCPYAAP83cyDV+1aOkTf1RCp/lM0PKvmxYN10RYsK631jrleGdcdkx
oSK//mSQbgcWnmAEZrzHoF1/0gso1HZgIn0YLzVhLSA/iXCX4QT2h3J5z3znluKG
1nv8NQdxei2DIIhASWfu804CA96cQKTTlaae2fweqXjdN1/v2nqOhngNyz1361mF
mr4XmaKH/ItTwOe72NI9ZcwS1lVaCvsIkTDCEXdm9rCNPAY10iTunIHFXRh+7KPz
lHGewCq/8TOohBRn0/NNfh7uRslOSZ/xKbN9tMBtw37Z8d2vvnXq/YWdsm1+JLVw
n6yYD/yacNJBlwpddla8eaVMjsF6nBnIgQOf9zKSe06nSTqvgwUHosgOECZJZ1Eu
zbH4yswbt02tKtKEFhx+v+OTge/06V+jGsqTWLsfrOCNLuA8H++z+pUENmpqnnHo
vaI47gC+TNpkgYGkkBT6B/m/U01BuOBBTzhIlMEZq9qkDWuM2cA5kW5V3FJUcfHn
w1IdYIg2Wxg7yHcQZemFQg==
-----END CERTIFICATE-----`,
  // EC P-384 (2025–2035)
  `-----BEGIN CERTIFICATE-----
MIICIjCCAaigAwIBAgIRAISp0Cl7DrWK5/8OgN52BgUwCgYIKoZIzj0EAwMwUjEc
MBoGA1UEAwwTS2V5IEF0dGVzdGF0aW9uIENBMTEQMA4GA1UECwwHQW5kcm9pZDET
MBEGA1UECgwKR29vZ2xlIExMQzELMAkGA1UEBhMCVVMwHhcNMjUwNzE3MjIzMjE4
WhcNMzUwNzE1MjIzMjE4WjBSMRwwGgYDVQQDDBNLZXkgQXR0ZXN0YXRpb24gQ0Ex
MRAwDgYDVQQLDAdBbmRyb2lkMRMwEQYDVQQKDApHb29nbGUgTExDMQswCQYDVQQG
EwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABCPaI3FO3z5bBQo8cuiEas4HjqCt
G/mLFfRT0MsIssPBEEU5Cfbt6sH5yOAxqEi5QagpU1yX4HwnGb7OtBYpDTB57uH5
Eczm34A5FNijV3s0/f0UPl7zbJcTx6xwqMIRq6NCMEAwDwYDVR0TAQH/BAUwAwEB
/zAOBgNVHQ8BAf8EBAMCAQYwHQYDVR0OBBYEFFIyuyz7RkOb3NaBqQ5lZuA0QepA
MAoGCCqGSM49BAMDA2gAMGUCMETfjPO/HwqReR2CS7p0ZWoD/LHs6hDi422opifH
EUaYLxwGlT9SLdjkVpz0UUOR5wIxAIoGyxGKRHVTpqpGRFiJtQEOOTp/+s1GcxeY
uR2zh/80lQyu9vAFCj6E4AXc+osmRg==
-----END CERTIFICATE-----`,
  // RSA-4096 (2016–2026)
  `-----BEGIN CERTIFICATE-----
MIIFYDCCA0igAwIBAgIJAOj6GWMU0voYMA0GCSqGSIb3DQEBCwUAMBsxGTAXBgNV
BAUTEGY5MjAwOWU4NTNiNmIwNDUwHhcNMTYwNTI2MTYyODUyWhcNMzYwNTI0MTYy
ODUyWjAbMRkwFwYDVQQFExBmOTIwMDllODUzYjZiMDQ1MIICIjANBgkqhkiG9w0B
AQEFAAOCAg8AMIICCgKCAgEAr7bHgiuxpwHsK7Qui8xUFmOr75gvMsd/dTEDDJdS
Sxtf6An7xyqpRR90PL2abxM1dEqlXnf2tqw1Ne4Xwl5jlRfdnJLmN0pTy/4lj4/7
tv0Sk3iiKkypnEUtR6WfMgH0QZfKHM1+di+y9TFRtv6y//0rb+T+W8a9nsNL/ggj
nar86461qO0rOs2cXjp3kOG1FEJ5MVmFmBGtnrKpa73XpXyTqRxB/M0n1n/W9nGq
C4FSYa04T6N5RIZGBN2z2MT5IKGbFlbC8UrW0DxW7AYImQQcHtGl/m00QLVWutHQ
oVJYnFPlXTcHYvASLu+RhhsbDmxMgJJ0mcDpvsC4PjvB+TxywElgS70vE0XmLD+O
JtvsBslHZvPBKCOdT0MS+tgSOIfga+z1Z1g7+DVagf7quvmag8jfPioyKvxnK/Eg
sTUVi2ghzq8wm27ud/mIM7AY2qEORR8Go3TVB4HzWQgpZrt3i5MIlCaY504LzSRi
igHCzAPlHws+W0rB5N+er5/2pJKnfBSDiCiFAVtCLOZ7gLiMm0jhO2B6tUXHI/+M
RPjy02i59lINMRRev56GKtcd9qO/0kUJWdZTdA2XoS82ixPvZtXQpUpuL12ab+9E
aDK8Z4RHJYYfCT3Q5vNAXaiWQ+8PTWm2QgBR/bkwSWc+NpUFgNPN9PvQi8WEg5Um
AGMCAwEAAaOBpjCBozAdBgNVHQ4EFgQUNmHhAHyIBQlRi0RsR/8aTMnqTxIwHwYD
VR0jBBgwFoAUNmHhAHyIBQlRi0RsR/8aTMnqTxIwDwYDVR0TAQH/BAUwAwEB/zAO
BgNVHQ8BAf8EBAMCAYYwQAYDVR0fBDkwNzA1oDOgMYYvaHR0cHM6Ly9hbmRyb2lk
Lmdvb2dsZWFwaXMuY29tL2F0dGVzdGF0aW9uL2NybC8wDQYJKoZIhvcNAQELBQAD
ggIBACDIw41L3KlXG0aMiS//cqrG+EShHUGo8HNsw30W1kJtjn6UBwRM6jnmiwfB
Pb8VA91chb2vssAtX2zbTvqBJ9+LBPGCdw/E53Rbf86qhxKaiAHOjpvAy5Y3m00m
qC0w/Zwvju1twb4vhLaJ5NkUJYsUS7rmJKHHBnETLi8GFqiEsqTWpG/6ibYCv7rY
DBJDcR9W62BW9jfIoBQcxUCUJouMPH25lLNcDc1ssqvC2v7iUgI9LeoM1sNovqPm
QUiG9rHli1vXxzCyaMTjwftkJLkf6724DFhuKug2jITV0QkXvaJWF4nUaHOTNA4u
JU9WDvZLI1j83A+/xnAJUucIv/zGJ1AMH2boHqF8CY16LpsYgBt6tKxxWH00XcyD
CdW2KlBCeqbQPcsFmWyWugxdcekhYsAWyoSf818NUsZdBWBaR/OukXrNLfkQ79Iy
ZohZbvabO/X+MVT3rriAoKc8oE2Uws6DF+60PV7/WIPjNvXySdqspImSN78mflxD
qwLqRBYkA3I75qppLGG9rp7UCdRjxMl8ZDBld+7yvHVgt1cVzJx9xnyGCC23Uaic
MDSXYrB4I4WHXPGjxhZuCuPBLTdOLU8YRvMYdEvYebWHMpvwGCF6bAx3JBpIeOQ1
wDB5y0USicV3YgYGmi+NZfhA4URSh77Yd6uuJOJENRaNVTzk
-----END CERTIFICATE-----`,
  // RSA-4096 (2019–2034)
  `-----BEGIN CERTIFICATE-----
MIIFHDCCAwSgAwIBAgIJANUP8luj8tazMA0GCSqGSIb3DQEBCwUAMBsxGTAXBgNV
BAUTEGY5MjAwOWU4NTNiNmIwNDUwHhcNMTkxMTIyMjAzNzU4WhcNMzQxMTE4MjAz
NzU4WjAbMRkwFwYDVQQFExBmOTIwMDllODUzYjZiMDQ1MIICIjANBgkqhkiG9w0B
AQEFAAOCAg8AMIICCgKCAgEAr7bHgiuxpwHsK7Qui8xUFmOr75gvMsd/dTEDDJdS
Sxtf6An7xyqpRR90PL2abxM1dEqlXnf2tqw1Ne4Xwl5jlRfdnJLmN0pTy/4lj4/7
tv0Sk3iiKkypnEUtR6WfMgH0QZfKHM1+di+y9TFRtv6y//0rb+T+W8a9nsNL/ggj
nar86461qO0rOs2cXjp3kOG1FEJ5MVmFmBGtnrKpa73XpXyTqRxB/M0n1n/W9nGq
C4FSYa04T6N5RIZGBN2z2MT5IKGbFlbC8UrW0DxW7AYImQQcHtGl/m00QLVWutHQ
oVJYnFPlXTcHYvASLu+RhhsbDmxMgJJ0mcDpvsC4PjvB+TxywElgS70vE0XmLD+O
JtvsBslHZvPBKCOdT0MS+tgSOIfga+z1Z1g7+DVagf7quvmag8jfPioyKvxnK/Eg
sTUVi2ghzq8wm27ud/mIM7AY2qEORR8Go3TVB4HzWQgpZrt3i5MIlCaY504LzSRi
igHCzAPlHws+W0rB5N+er5/2pJKnfBSDiCiFAVtCLOZ7gLiMm0jhO2B6tUXHI/+M
RPjy02i59lINMRRev56GKtcd9qO/0kUJWdZTdA2XoS82ixPvZtXQpUpuL12ab+9E
aDK8Z4RHJYYfCT3Q5vNAXaiWQ+8PTWm2QgBR/bkwSWc+NpUFgNPN9PvQi8WEg5Um
AGMCAwEAAaNjMGEwHQYDVR0OBBYEFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMB8GA1Ud
IwQYMBaAFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMA8GA1UdEwEB/wQFMAMBAf8wDgYD
VR0PAQH/BAQDAgIEMA0GCSqGSIb3DQEBCwUAA4ICAQBOMaBc8oumXb2voc7XCWnu
XKhBBK3e2KMGz39t7lA3XXRe2ZLLAkLM5y3J7tURkf5a1SutfdOyXAmeE6SRo83U
h6WszodmMkxK5GM4JGrnt4pBisu5igXEydaW7qq2CdC6DOGjG+mEkN8/TA6p3cno
L/sPyz6evdjLlSeJ8rFBH6xWyIZCbrcpYEJzXaUOEaxxXxgYz5/cTiVKN2M1G2ok
QBUIYSY6bjEL4aUN5cfo7ogP3UvliEo3Eo0YgwuzR2v0KR6C1cZqZJSTnghIC/vA
D32KdNQ+c3N+vl2OTsUVMC1GiWkngNx1OO1+kXW+YTnnTUOtOIswUP/Vqd5SYgAI
mMAfY8U9/iIgkQj6T2W6FsScy94IN9fFhE1UtzmLoBIuUFsVXJMTz+Jucth+IqoW
Fua9v1R93/k98p41pjtFX+H8DslVgfP097vju4KDlqN64xV1grw3ZLl4CiOe/A91
oeLm2UHOq6wn3esB4r2EIQKb6jTVGu5sYCcdWpXr0AUVqcABPdgL+H7qJguBw09o
jm6xNIrw2OocrDKsudk/okr/AwqEyPKw9WnMlQgLIKw1rODG2NvU9oR3GVGdMkUB
ZutL8VuFkERQGt6vQ2OCw0sV47VMkuYbacK/xyZFiRcrPJPb41zgbQj9XAEyLKCH
ex0SdDrx+tWUDqG8At2JHA==
-----END CERTIFICATE-----`,
  // RSA-4096 (2021–2036)
  `-----BEGIN CERTIFICATE-----
MIIFHDCCAwSgAwIBAgIJAMNrfES5rhgxMA0GCSqGSIb3DQEBCwUAMBsxGTAXBgNV
BAUTEGY5MjAwOWU4NTNiNmIwNDUwHhcNMjExMTE3MjMxMDQyWhcNMzYxMTEzMjMx
MDQyWjAbMRkwFwYDVQQFExBmOTIwMDllODUzYjZiMDQ1MIICIjANBgkqhkiG9w0B
AQEFAAOCAg8AMIICCgKCAgEAr7bHgiuxpwHsK7Qui8xUFmOr75gvMsd/dTEDDJdS
Sxtf6An7xyqpRR90PL2abxM1dEqlXnf2tqw1Ne4Xwl5jlRfdnJLmN0pTy/4lj4/7
tv0Sk3iiKkypnEUtR6WfMgH0QZfKHM1+di+y9TFRtv6y//0rb+T+W8a9nsNL/ggj
nar86461qO0rOs2cXjp3kOG1FEJ5MVmFmBGtnrKpa73XpXyTqRxB/M0n1n/W9nGq
C4FSYa04T6N5RIZGBN2z2MT5IKGbFlbC8UrW0DxW7AYImQQcHtGl/m00QLVWutHQ
oVJYnFPlXTcHYvASLu+RhhsbDmxMgJJ0mcDpvsC4PjvB+TxywElgS70vE0XmLD+O
JtvsBslHZvPBKCOdT0MS+tgSOIfga+z1Z1g7+DVagf7quvmag8jfPioyKvxnK/Eg
sTUVi2ghzq8wm27ud/mIM7AY2qEORR8Go3TVB4HzWQgpZrt3i5MIlCaY504LzSRi
igHCzAPlHws+W0rB5N+er5/2pJKnfBSDiCiFAVtCLOZ7gLiMm0jhO2B6tUXHI/+M
RPjy02i59lINMRRev56GKtcd9qO/0kUJWdZTdA2XoS82ixPvZtXQpUpuL12ab+9E
aDK8Z4RHJYYfCT3Q5vNAXaiWQ+8PTWm2QgBR/bkwSWc+NpUFgNPN9PvQi8WEg5Um
AGMCAwEAAaNjMGEwHQYDVR0OBBYEFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMB8GA1Ud
IwQYMBaAFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMA8GA1UdEwEB/wQFMAMBAf8wDgYD
VR0PAQH/BAQDAgIEMA0GCSqGSIb3DQEBCwUAA4ICAQBTNNZe5cuf8oiq+jV0itTG
zWVhSTjOBEk2FQvh11J3o3lna0o7rd8RFHnN00q4hi6TapFhh4qaw/iG6Xg+xOan
63niLWIC5GOPFgPeYXM9+nBb3zZzC8ABypYuCusWCmt6Tn3+Pjbz3MTVhRGXuT/T
QH4KGFY4PhvzAyXwdjTOCXID+aHud4RLcSySr0Fq/L+R8TWalvM1wJJPhyRjqRCJ
erGtfBagiALzvhnmY7U1qFcS0NCnKjoO7oFedKdWlZz0YAfu3aGCJd4KHT0MsGiL
Zez9WP81xYSrKMNEsDK+zK5fVzw6jA7cxmpXcARTnmAuGUeI7VVDhDzKeVOctf3a
0qQLwC+d0+xrETZ4r2fRGNw2YEs2W8Qj6oDcfPvq9JySe7pJ6wcHnl5EZ0lwc4xH
7Y4Dx9RA1JlfooLMw3tOdJZH0enxPXaydfAD3YifeZpFaUzicHeLzVJLt9dvGB0b
HQLE4+EqKFgOZv2EoP686DQqbVS1u+9k0p2xbMA105TBIk7npraa8VM0fnrRKi7w
lZKwdH+aNAyhbXRW9xsnODJ+g8eF452zvbiKKngEKirK5LGieoXBX7tZ9D1GNBH2
Ob3bKOwwIWdEFle/YF/h6zWgdeoaNGDqVBrLr2+0DtWoiB1aDEjLWl9FmyIUyUm7
mD/vFDkzF+wm7cyWpQpCVQ==
-----END CERTIFICATE-----`,
];

const GOOGLE_ROOT_FINGERPRINTS = new Set(
  GOOGLE_ATTESTATION_ROOT_PEMS.map((pem) => new X509Certificate(pem).fingerprint256.toUpperCase())
);

const EXPECTED_PACKAGE_NAME = "com.seyone22.cook";
const CHALLENGE_TTL_MS = 120_000;
const REQUEST_TS_WINDOW_MS = 300_000;
const GRANT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Android Key Attestation extension OID: 1.3.6.1.4.1.11129.2.1.17
const KEY_ATTESTATION_OID_DER = Buffer.from("060a2b06010401d679020111", "hex");

// In-memory replay caches (pruned on write)
const usedChallenges = new Map<string, number>();
const usedNonces = new Map<string, number>();

function pruneReplayMap(map: Map<string, number>, now: number) {
  if (map.size < 200) return;
  for (const [k, exp] of map.entries()) {
    if (exp <= now) map.delete(k);
  }
}

function getSigningSecret(): string {
  const secret =
    process.env.COOK_CHAT_SIGNING_SECRET ||
    process.env.COOK_CHAT_API_KEY ||
    process.env.INTERNAL_API_SECRET;
  if (!secret) {
    throw new Error("COOK_CHAT_API_KEY or COOK_CHAT_SIGNING_SECRET is not configured");
  }
  return secret;
}

function hmacHex(secret: string, data: string): string {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

export function createChallenge(): { challenge: string; expiresAt: number } {
  const nonce = crypto.randomBytes(16).toString("hex");
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;
  const payload = `${nonce}.${expiresAt}`;
  const sig = hmacHex(getSigningSecret(), payload);
  return { challenge: `${payload}.${sig}`, expiresAt };
}

export function verifyAndConsumeChallenge(challenge: string): boolean {
  const parts = challenge.split(".");
  if (parts.length !== 3) return false;
  const [nonce, expStr, sig] = parts;
  const exp = Number(expStr);
  const now = Date.now();
  if (!nonce || !Number.isFinite(exp) || exp < now || exp > now + CHALLENGE_TTL_MS + 5_000) {
    return false;
  }
  const expectedSig = hmacHex(getSigningSecret(), `${nonce}.${expStr}`);
  if (!timingSafeHexEqual(sig, expectedSig)) return false;

  if (usedChallenges.has(nonce)) return false;
  pruneReplayMap(usedChallenges, now);
  usedChallenges.set(nonce, exp);
  return true;
}

// --- Minimal ASN.1 DER reader ---
interface DerNode {
  tag: number;
  tagClass: number;
  constructed: boolean;
  headerLen: number;
  valueStart: number;
  valueEnd: number;
  bytes: Buffer;
}

function readDerNode(buf: Buffer, offset: number): DerNode {
  if (offset >= buf.length) throw new Error("Unexpected end of DER");
  const first = buf[offset];
  const tagClass = (first & 0xc0) >> 6;
  const constructed = (first & 0x20) !== 0;
  let tag = first & 0x1f;
  let pos = offset + 1;

  if (tag === 0x1f) {
    tag = 0;
    while (pos < buf.length) {
      const b = buf[pos++];
      tag = (tag << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) break;
    }
  }

  if (pos >= buf.length) throw new Error("Unexpected end of DER length");
  const lenByte = buf[pos++];
  let length = 0;
  if ((lenByte & 0x80) === 0) {
    length = lenByte;
  } else {
    const numOctets = lenByte & 0x7f;
    if (numOctets === 0 || numOctets > 4 || pos + numOctets > buf.length) {
      throw new Error("Unsupported DER length");
    }
    for (let i = 0; i < numOctets; i++) {
      length = (length << 8) | buf[pos++];
    }
  }

  const valueStart = pos;
  const valueEnd = valueStart + length;
  if (valueEnd > buf.length) throw new Error("DER length exceeds buffer");

  return {
    tag,
    tagClass,
    constructed,
    headerLen: valueStart - offset,
    valueStart,
    valueEnd,
    bytes: buf.subarray(valueStart, valueEnd),
  };
}

function readDerChildren(buf: Buffer, start = 0, end = buf.length): DerNode[] {
  const children: DerNode[] = [];
  let pos = start;
  while (pos < end) {
    const node = readDerNode(buf, pos);
    children.push(node);
    pos = node.valueEnd;
  }
  return children;
}

function readDerInt(node: DerNode): number {
  let val = 0;
  for (const b of node.bytes) {
    val = (val << 8) | b;
  }
  return val;
}

function extractKeyAttestationExtension(rawCertDer: Buffer): Buffer | null {
  const idx = rawCertDer.indexOf(KEY_ATTESTATION_OID_DER);
  if (idx === -1) return null;

  let pos = idx + KEY_ATTESTATION_OID_DER.length;
  // Optional BOOLEAN critical flag (0x01 0x01 0xFF/0x00)
  if (pos < rawCertDer.length && rawCertDer[pos] === 0x01) {
    const boolNode = readDerNode(rawCertDer, pos);
    pos = boolNode.valueEnd;
  }
  const extOctetString = readDerNode(rawCertDer, pos);
  if (extOctetString.tag !== 0x04) {
    throw new Error("Invalid attestation extension OCTET STRING");
  }
  return extOctetString.bytes;
}

interface ParsedAttestation {
  attestationSecurityLevel: number;
  attestationChallenge: Buffer;
  packageNames: string[];
  signatureDigestsHex: string[];
}

function parseKeyAttestationExtension(extBytes: Buffer): ParsedAttestation {
  const seq = readDerNode(extBytes, 0);
  const fields = readDerChildren(extBytes, seq.valueStart, seq.valueEnd);
  if (fields.length < 8) {
    throw new Error("Invalid KeyDescription sequence");
  }

  // KeyDescription ::= SEQUENCE {
  //   [0] attestationVersion INTEGER,
  //   [1] attestationSecurityLevel SecurityLevel (ENUMERATED),
  //   [2] keymasterVersion INTEGER,
  //   [3] keymasterSecurityLevel SecurityLevel,
  //   [4] attestationChallenge OCTET STRING,
  //   [5] uniqueId OCTET STRING,
  //   [6] softwareEnforced AuthorizationList,
  //   [7] teeEnforced AuthorizationList
  // }
  const attestationSecurityLevel = readDerInt(fields[1]);
  const attestationChallenge = fields[4].bytes;

  const packageNames: string[] = [];
  const signatureDigestsHex: string[] = [];

  // Check both softwareEnforced (fields[6]) and teeEnforced (fields[7]) for tag 709 (attestationApplicationId)
  for (const authListNode of [fields[6], fields[7]]) {
    const tags = readDerChildren(extBytes, authListNode.valueStart, authListNode.valueEnd);
    for (const t of tags) {
      if (t.tagClass === 2 && t.tag === 709) {
        // Explicit wrapper -> OCTET STRING containing AttestationApplicationId SEQUENCE
        const appIdOctet = readDerNode(extBytes, t.valueStart);
        const appIdSeq = readDerNode(appIdOctet.bytes, 0);
        const appIdFields = readDerChildren(appIdOctet.bytes, appIdSeq.valueStart, appIdSeq.valueEnd);
        if (appIdFields.length >= 2) {
          // package_infos: SET OF AttestationPackageInfo
          const pkgSet = readDerChildren(
            appIdOctet.bytes,
            appIdFields[0].valueStart,
            appIdFields[0].valueEnd
          );
          for (const pkgSeq of pkgSet) {
            const pkgFields = readDerChildren(appIdOctet.bytes, pkgSeq.valueStart, pkgSeq.valueEnd);
            if (pkgFields.length >= 1) {
              packageNames.push(pkgFields[0].bytes.toString("utf8"));
            }
          }
          // signature_digests: SET OF OCTET STRING
          const sigSet = readDerChildren(
            appIdOctet.bytes,
            appIdFields[1].valueStart,
            appIdFields[1].valueEnd
          );
          for (const sigOctet of sigSet) {
            signatureDigestsHex.push(sigOctet.bytes.toString("hex").toLowerCase());
          }
        }
      }
    }
  }

  return {
    attestationSecurityLevel,
    attestationChallenge,
    packageNames,
    signatureDigestsHex,
  };
}

export interface DeviceGrantPayload {
  sub: string;
  pkg: string;
  pub: string;
  iat: number;
  exp: number;
}

export function verifyAndIssueDeviceGrant(
  challenge: string,
  certificateChainBase64: string[]
): { deviceGrant: string; expiresAt: number } {
  if (!verifyAndConsumeChallenge(challenge)) {
    throw new Error("Invalid or expired attestation challenge");
  }
  if (!Array.isArray(certificateChainBase64) || certificateChainBase64.length < 2) {
    throw new Error("Invalid certificate chain");
  }

  const certs = certificateChainBase64.map((b64) => new X509Certificate(Buffer.from(b64, "base64")));
  const now = Date.now();

  // Verify chain signatures & validity windows
  for (let i = 0; i < certs.length; i++) {
    const cert = certs[i];
    const from = Date.parse(cert.validFrom);
    const to = Date.parse(cert.validTo);
    if (Number.isFinite(from) && now < from) {
      throw new Error(`Certificate ${i} is not yet valid`);
    }
    if (Number.isFinite(to) && now > to) {
      throw new Error(`Certificate ${i} is expired`);
    }
    if (i < certs.length - 1) {
      const ok = cert.verify(certs[i + 1].publicKey);
      if (!ok) {
        throw new Error(`Certificate chain signature failed at index ${i}`);
      }
    }
  }

  // Verify root is a trusted Google Hardware Attestation Root CA
  const rootCert = certs[certs.length - 1];
  const rootFp = rootCert.fingerprint256.toUpperCase();
  if (!GOOGLE_ROOT_FINGERPRINTS.has(rootFp)) {
    throw new Error("Untrusted attestation root certificate");
  }

  // Parse and validate Android Key Attestation extension on leaf cert
  const leafCert = certs[0];
  const extBytes = extractKeyAttestationExtension(leafCert.raw);
  if (!extBytes) {
    throw new Error("Missing Android Key Attestation extension");
  }

  const parsed = parseKeyAttestationExtension(extBytes);

  // SecurityLevel: 0 = Software, 1 = TrustedEnvironment, 2 = StrongBox
  if (parsed.attestationSecurityLevel < 1) {
    throw new Error("Software-only key attestation rejected; hardware keystore required");
  }

  // Verify challenge binding (accept sha256(challenge) or raw utf8 challenge)
  const expectedChallengeSha256 = crypto.createHash("sha256").update(challenge, "utf8").digest();
  const expectedChallengeRaw = Buffer.from(challenge, "utf8");
  const challengeMatches =
    (parsed.attestationChallenge.length === expectedChallengeSha256.length &&
      crypto.timingSafeEqual(parsed.attestationChallenge, expectedChallengeSha256)) ||
    (parsed.attestationChallenge.length === expectedChallengeRaw.length &&
      crypto.timingSafeEqual(parsed.attestationChallenge, expectedChallengeRaw));
  if (!challengeMatches) {
    throw new Error("Attestation challenge mismatch");
  }

  // Verify package name
  if (!parsed.packageNames.includes(EXPECTED_PACKAGE_NAME)) {
    throw new Error(`Unexpected package name: ${parsed.packageNames.join(",")}`);
  }

  // Verify APK signing certificate SHA-256 if configured
  const allowedCertsRaw = process.env.COOK_ALLOWED_CERT_SHA256;
  if (allowedCertsRaw && allowedCertsRaw.trim().length > 0) {
    const allowed = new Set(
      allowedCertsRaw
        .split(",")
        .map((s) => s.trim().replace(/:/g, "").toLowerCase())
        .filter(Boolean)
    );
    const matchesCert = parsed.signatureDigestsHex.some((d) => allowed.has(d));
    if (!matchesCert) {
      throw new Error("APK signing certificate digest not allowlisted");
    }
  }

  // Issue stateless server-signed Device Grant bound to the hardware public key
  const spkiDer = leafCert.publicKey.export({ type: "spki", format: "der" }) as Buffer;
  const sub = crypto.createHash("sha256").update(spkiDer).digest("hex");
  const iat = now;
  const expiresAt = now + GRANT_TTL_MS;

  const payload: DeviceGrantPayload = {
    sub,
    pkg: EXPECTED_PACKAGE_NAME,
    pub: spkiDer.toString("base64"),
    iat,
    exp: expiresAt,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hmacHex(getSigningSecret(), payloadB64);

  return { deviceGrant: `${payloadB64}.${sig}`, expiresAt };
}

export function verifySignedRequest(params: {
  deviceGrant: string | null;
  timestamp: string | null;
  nonce: string | null;
  signatureBase64: string | null;
  rawBody: string;
}): { ok: true; deviceSub: string } | { ok: false; reason: string } {
  const { deviceGrant, timestamp, nonce, signatureBase64, rawBody } = params;
  if (!deviceGrant || !timestamp || !nonce || !signatureBase64) {
    return { ok: false, reason: "Missing hardware attestation headers" };
  }

  // 1. Verify Device Grant HMAC and expiry
  const grantParts = deviceGrant.split(".");
  if (grantParts.length !== 2) {
    return { ok: false, reason: "Malformed device grant" };
  }
  const [payloadB64, grantSig] = grantParts;
  const expectedGrantSig = hmacHex(getSigningSecret(), payloadB64);
  if (!timingSafeHexEqual(grantSig, expectedGrantSig)) {
    return { ok: false, reason: "Invalid device grant signature" };
  }

  let payload: DeviceGrantPayload;
  try {
    payload = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as DeviceGrantPayload;
  } catch {
    return { ok: false, reason: "Invalid device grant payload" };
  }

  const now = Date.now();
  if (payload.pkg !== EXPECTED_PACKAGE_NAME || !payload.pub || now > payload.exp) {
    return { ok: false, reason: "Expired or invalid device grant" };
  }

  // 2. Verify timestamp freshness & nonce uniqueness
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(now - ts) > REQUEST_TS_WINDOW_MS) {
    return { ok: false, reason: "Request timestamp out of window" };
  }
  if (nonce.length < 16 || usedNonces.has(nonce)) {
    return { ok: false, reason: "Replay or invalid nonce" };
  }
  pruneReplayMap(usedNonces, now);
  usedNonces.set(nonce, now + REQUEST_TS_WINDOW_MS * 2);

  // 3. Verify ECDSA-SHA256 signature over `${ts}.${nonce}.${sha256(rawBody)}`
  try {
    const bodyHash = crypto.createHash("sha256").update(rawBody, "utf8").digest("hex");
    const signedContent = Buffer.from(`${timestamp}.${nonce}.${bodyHash}`, "utf8");
    const pubKey = crypto.createPublicKey({
      key: Buffer.from(payload.pub, "base64"),
      format: "der",
      type: "spki",
    });
    const sigBuf = Buffer.from(signatureBase64, "base64");
    const valid = crypto.verify("sha256", signedContent, pubKey, sigBuf);
    if (!valid) {
      return { ok: false, reason: "Invalid hardware key signature" };
    }
    return { ok: true, deviceSub: payload.sub };
  } catch {
    return { ok: false, reason: "Signature verification error" };
  }
}
