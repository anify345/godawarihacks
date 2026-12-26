import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PublicHeader from '../components/PublicHeader';
import { useAuth } from '../context/AuthContext';

function ResourcesBody() {
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Nepal Safety &amp; Reporting Resources</h1>
          <p>Practical first steps and official public contacts if you experience digital fraud in Nepal.</p>
        </div>
      </div>

      <div className="stack-lg">
        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>First 15 minutes after a suspected scam</h2>
          <ul className="info-list text-sm">
            <li>
              <strong>Contact your bank or digital wallet immediately:</strong> Ask to freeze the account, card, or
              mobile banking credentials if you shared an OTP, MPIN, or clicked a payment link.
            </li>
            <li>
              <strong>Change passwords from a clean device:</strong> Start with your primary email, banking/wallet apps,
              and social media accounts. Enable two-factor authentication.
            </li>
            <li>
              <strong>Do not delete messages yet:</strong> Capture full screenshots showing sender phone numbers,
              profile links, transaction IDs, and timestamps before blocking the sender.
            </li>
            <li>
              <strong>Warn close contacts:</strong> If your social media or messaging account was taken over, notify
              friends and family through a different channel so they do not send money to the impersonator.
            </li>
          </ul>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 17, marginBottom: 10 }}>Official reporting channels</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Purpose</th>
                  <th>Published contact</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Nepal Police Cyber Bureau</strong>
                  </td>
                  <td>Reporting online fraud, impersonation, social media hijacking, and cybercrime.</td>
                  <td>
                    <a
                      href="https://cyberbureau.nepalpolice.gov.np"
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      cyberbureau.nepalpolice.gov.np
                    </a>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>Nepal Police Emergency</strong>
                  </td>
                  <td>Urgent police assistance across Nepal.</td>
                  <td className="text-mono">100</td>
                </tr>
                <tr>
                  <td>
                    <strong>Your Bank / Wallet Provider</strong>
                  </td>
                  <td>Immediate freeze, dispute inquiry, and official transaction statement.</td>
                  <td>Use the helpline listed inside the official app or on the back of your card.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-paper">
          <h2 style={{ fontSize: 16, marginBottom: 8 }}>What to bring when filing an official complaint</h2>
          <ul className="info-list text-sm">
            <li>A concise chronological timeline of what happened (SCAMTRACE PDF export helps organize this).</li>
            <li>Screenshots of the full conversation, sender number, URL, or social profile.</li>
            <li>Bank or digital wallet transaction receipts showing reference IDs, amounts, and recipient accounts.</li>
            <li>Your original phone or device with the original messages preserved whenever possible.</li>
          </ul>
          <div className="mt-4">
            <Link to="/cases?new=1" className="btn btn-primary btn-sm">
              Start an incident case
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const { user } = useAuth();
  if (user) {
    return (
      <Layout>
        <ResourcesBody />
      </Layout>
    );
  }
  return (
    <div>
      <PublicHeader />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 64, maxWidth: 960 }}>
        <ResourcesBody />
      </main>
    </div>
  );
}
