import Layout from "../components/Layout";
import PublicHeader from "../components/PublicHeader";
import { useAuth } from "../context/AuthContext";

function PrivacyBody() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Privacy, Security &amp; Prototype Limitations</h1>
          <p>
            How SCAMTRACE handles uploaded files, account security, and
            automated checks.
          </p>
        </div>
      </div>

      <div className="stack-lg">
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Evidence handling</h2>
          <ul className="info-list text-sm">
            <li>
              Uploaded evidence files are stored outside the public web
              directory under server-generated random filenames.
            </li>
            <li>
              Every file upload checks both the allowed extension list (.png,
              .jpg, .jpeg, .pdf, .txt, .csv) and the actual file content
              signature.
            </li>
            <li>
              Every evidence download and integrity check requires an
              authenticated session that owns the parent case.
            </li>
            <li>
              Uploaded evidence files are never sent to VirusTotal or any
              third-party scanning service.
            </li>
          </ul>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>
            What SHA-256 hashes do — and do not — prove
          </h2>
          <p className="text-sm" style={{ lineHeight: 1.65 }}>
            Before upload, your browser calculates the file's SHA-256 digest.
            The server independently hashes the received bytes and rejects an
            upload if the digests differ, then stores the verified digest with
            the record. Later, the integrity check recalculates that digest
            from storage. A matching hash indicates the stored file matches
            the previously recorded bytes. It does <strong>not</strong>{" "}
            prove the file was genuine before upload, does not verify the
            truthfulness of the content, and is <strong>not</strong> a digital
            signature.
          </p>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>
            Passive threat analysis
          </h2>
          <p className="text-sm" style={{ lineHeight: 1.65 }}>
            The message and URL analysis tool parses text locally and checks
            structural heuristics (such as punycode, IP-literal hosts, shortened
            URLs, brand lookalikes, and urgency/OTP language). It never visits
            submitted URLs. Optional external reputation services are disabled
            unless explicitly configured by the operator.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function PrivacyPage() {
  const { user } = useAuth();
  if (user) {
    return (
      <Layout>
        <PrivacyBody />
      </Layout>
    );
  }
  return (
    <div>
      <PublicHeader />
      <main
        className="container"
        style={{ paddingTop: 32, paddingBottom: 64, maxWidth: 960 }}
      >
        <PrivacyBody />
      </main>
    </div>
  );
}
