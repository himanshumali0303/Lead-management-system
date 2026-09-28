// // import { useState, useEffect } from "react";
// 
// // const getFriendlyError = (err, fallback) => {
// //   if (err instanceof Error && err.message === "Failed to fetch") {
// //     return "Backend server is not reachable. Make sure Django is running on port 8000.";
// //   }
// 
// //   return err?.message || fallback;
// // };
// 
// // function App() {
// //   const [token, setToken] = useState(localStorage.getItem("token") || "");
// //   const [username, setUsername] = useState("");
// //   const [password, setPassword] = useState("");
// //   const [leads, setLeads] = useState([]);
// //   const [search, setSearch] = useState("");
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState("");
// 
// //   const handleLogin = async (e) => {
// //     e.preventDefault();
// //     setLoading(true);
// //     setError("");
// 
// //     try {
// //       const response = await fetch("/api/account/login/", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ username, password }),
// //       });
// 
// //       const data = await response.json().catch(() => ({}));
// //       if (!response.ok) {
// //         throw new Error(
// //           data?.error || data?.detail || "Invalid username or password",
// //         );
// //       }
// 
// //       localStorage.setItem("token", data.token);
// //       setToken(data.token);
// //     } catch (err) {
// //       setError(getFriendlyError(err, "Login failed"));
// //     } finally {
// //       setLoading(false);
// //     }
// //   };
// 
// //   useEffect(() => {
// //     if (!token) return;
// 
// //     let cancelled = false;
// 
// //     const load = async () => {
// //       const allLeads = [];
// //       let page = 1;
// 
// //       while (true) {
// //         const response = await fetch(`/api/leads/?page=${page}&page_size=100`, {
// //           headers: {
// //             "Content-Type": "application/json",
// //             Authorization: `Token ${token}`,
// //           },
// //         });
// 
// //         if (response.status === 401) {
// //           localStorage.removeItem("token");
// //           setToken("");
// //           setLeads([]);
// //           setError("Session expired. Please login again.");
// //           return;
// //         }
// 
// //         if (!response.ok) throw new Error(`Error ${response.status}`);
// 
// //         const data = await response.json().catch(() => ({}));
// //         allLeads.push(...(data.results || []));
// //         page += 1;
// 
// //         if (page > (data.total_pages || 1)) break;
// //       }
// 
// //       if (!cancelled) setLeads(allLeads);
// //     };
// 
// //     Promise.resolve()
// //       .then(() => {
// //         if (!cancelled) setLoading(true);
// //         if (!cancelled) setError("");
// //       })
// //       .then(load)
// //       .catch((err) => {
// //         if (!cancelled) setError(err.message);
// //       })
// //       .finally(() => {
// //         if (!cancelled) setLoading(false);
// //       });
// 
// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [token]);
// 
// //   const handleLogout = () => {
// //     localStorage.removeItem("token");
// //     setToken("");
// //     setLeads([]);
// //   };
// 
// //   const normalizeText = (value) =>
// //     String(value ?? "")
// //       .toLowerCase()
// //       .trim();
// 
// //   const filteredLeads = leads.filter((item) => {
// //     const query = normalizeText(search);
// //     if (!query) return true;
// 
// //     const searchableText = [
// //       item?.name,
// //       item?.email,
// //       item?.service_required,
// //       item?.status,
// //       item?.phone,
// //       item?.company_name,
// //       item?.source,
// //       item?.message,
// //     ]
// //       .filter(Boolean)
// //       .join(" ")
// //       .toLowerCase();
// 
// //     return searchableText.includes(query);
// //   });
// 
// //   if (!token) {
// //     return (
// //       <div style={styles.loginBg}>
// //         <div style={styles.loginCard}>
// //           <h2
// //             style={{ margin: "0 0 8px 0", fontSize: "22px", color: "#1e293b" }}
// //           >
// //             Welcome Back
// //           </h2>
// //           <p
// //             style={{ margin: "0 0 24px 0", fontSize: "14px", color: "#64748b" }}
// //           >
// //             Sign in to access your leads
// //           </p>
// 
// //           {error && <div style={styles.errorBanner}>{error}</div>}
// 
// //           <form onSubmit={handleLogin}>
// //             <div style={{ marginBottom: "16px" }}>
// //               <label style={styles.label}>Username</label>
// //               <input
// //                 type="text"
// //                 value={username}
// //                 onChange={(e) => setUsername(e.target.value)}
// //                 required
// //                 style={styles.input}
// //                 placeholder="Enter username"
// //               />
// //             </div>
// //             <div style={{ marginBottom: "24px" }}>
// //               <label style={styles.label}>Password</label>
// //               <input
// //                 type="password"
// //                 value={password}
// //                 onChange={(e) => setPassword(e.target.value)}
// //                 required
// //                 style={styles.input}
// //                 placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
// //               />
// //             </div>
// //             <button type="submit" disabled={loading} style={styles.primaryBtn}>
// //               {loading ? "Authenticating..." : "Sign In"}
// //             </button>
// //           </form>
// //         </div>
// //       </div>
// //     );
// //   }
// 
// //   return (
// //     <div style={styles.appBg}>
// //       {/* Top Navigation */}
// //       <nav style={styles.navbar}>
// //         <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
// //           <div style={styles.logoDot}></div>
// //           <span
// //             style={{ fontWeight: "600", fontSize: "18px", color: "#0f172a" }}
// //           >
// //             Leads Overview
// //           </span>
// //           <span style={styles.countBadge}>{filteredLeads.length}</span>
// //         </div>
// //         <button onClick={handleLogout} style={styles.logoutBtn}>
// //           Logout
// //         </button>
// //       </nav>
// 
// //       {/* Main Container */}
// //       <main style={styles.container}>
// //         {/* Search Input */}
// //         <div style={{ marginBottom: "24px" }}>
// //           <input
// //             type="text"
// //             placeholder="Search leads by name, email, or service..."
// //             value={search}
// //             onChange={(e) => setSearch(e.target.value)}
// //             style={styles.searchInput}
// //           />
// //         </div>
// 
// //         {/* Content Section */}
// //         {loading ? (
// //           <div
// //             style={{ textAlign: "center", padding: "60px 0", color: "#64748b" }}
// //           >
// //             Loading database...
// //           </div>
// //         ) : error ? (
// //           <div style={styles.errorBanner}>{error}</div>
// //         ) : filteredLeads.length === 0 ? (
// //           <div style={styles.emptyState}>No leads found.</div>
// //         ) : (
// //           <div style={styles.grid}>
// //             {filteredLeads.map((lead) => (
// //               <div key={lead.id} style={styles.card}>
// //                 <div style={styles.cardHeader}>
// //                   <h3 style={styles.cardTitle}>{lead.name}</h3>
// //                   <span style={getStatusStyle(lead.status)}>{lead.status}</span>
// //                 </div>
// 
// //                 <p style={styles.serviceText}>
// //                   {lead.service_required || "General Inquiry"}
// //                 </p>
// 
// //                 <div style={styles.cardFooter}>
// //                   <span style={styles.metaText}>âœ‰ {lead.email}</span>
// //                   <span style={styles.budgetText}>
// //                     ${lead.budget ? Number(lead.budget).toLocaleString() : "0"}
// //                   </span>
// //                 </div>
// //               </div>
// //             ))}
// //           </div>
// //         )}
// //       </main>
// //     </div>
// //   );
// // }
// 
// // // Status Badges (Subtle & Clean Colors)
// // const getStatusStyle = (status) => {
// //   const base = {
// //     padding: "4px 10px",
// //     borderRadius: "20px",
// //     fontSize: "12px",
// //     fontWeight: "500",
// //   };
// //   switch (status) {
// //     case "New":
// //       return { ...base, backgroundColor: "#eff6ff", color: "#2563eb" };
// //     case "Converted":
// //       return { ...base, backgroundColor: "#f0fdf4", color: "#16a34a" };
// //     case "Lost":
// //       return { ...base, backgroundColor: "#fef2f2", color: "#dc2626" };
// //     default:
// //       return { ...base, backgroundColor: "#f8fafc", color: "#64748b" };
// //   }
// // };
// 
// // // Clean Inline Styling
// // const styles = {
// //   loginBg: {
// //     display: "flex",
// //     justifyContent: "center",
// //     alignItems: "center",
// //     minHeight: "100vh",
// //     backgroundColor: "#f8fafc",
// //   },
// //   loginCard: {
// //     width: "100%",
// //     maxWidth: "360px",
// //     padding: "32px",
// //     borderRadius: "16px",
// //     backgroundColor: "#ffffff",
// //     border: "1px solid #e2e8f0",
// //     boxShadow: "0 10px 15px -3px rgba(0,0,0,0.03)",
// //   },
// //   label: {
// //     display: "block",
// //     marginBottom: "6px",
// //     fontSize: "13px",
// //     color: "#475569",
// //     fontWeight: "500",
// //   },
// //   input: {
// //     width: "100%",
// //     padding: "10px 12px",
// //     borderRadius: "8px",
// //     border: "1px solid #cbd5e1",
// //     fontSize: "14px",
// //     outline: "none",
// //     boxSizing: "border-box",
// //   },
// //   primaryBtn: {
// //     width: "100%",
// //     padding: "11px",
// //     backgroundColor: "#0f172a",
// //     color: "#fff",
// //     border: "none",
// //     borderRadius: "8px",
// //     fontWeight: "500",
// //     cursor: "pointer",
// //     fontSize: "14px",
// //   },
// 
// //   appBg: {
// //     backgroundColor: "#f8fafc",
// //     minHeight: "100vh",
// //     fontFamily: "system-ui, -apple-system, sans-serif",
// //   },
// //   navbar: {
// //     display: "flex",
// //     justifyContent: "space-between",
// //     alignItems: "center",
// //     padding: "16px 32px",
// //     backgroundColor: "#ffffff",
// //     borderBottom: "1px solid #e2e8f0",
// //   },
// //   logoDot: {
// //     width: "10px",
// //     height: "10px",
// //     backgroundColor: "#2563eb",
// //     borderRadius: "50%",
// //   },
// //   countBadge: {
// //     backgroundColor: "#f1f5f9",
// //     color: "#475569",
// //     padding: "2px 8px",
// //     borderRadius: "12px",
// //     fontSize: "12px",
// //     fontWeight: "600",
// //   },
// //   logoutBtn: {
// //     padding: "6px 14px",
// //     backgroundColor: "transparent",
// //     color: "#64748b",
// //     border: "1px solid #cbd5e1",
// //     borderRadius: "6px",
// //     cursor: "pointer",
// //     fontSize: "13px",
// //   },
// 
// //   container: { maxWidth: "960px", margin: "32px auto", padding: "0 20px" },
// //   searchInput: {
// //     width: "100%",
// //     padding: "12px 16px",
// //     borderRadius: "10px",
// //     border: "1px solid #e2e8f0",
// //     fontSize: "14px",
// //     outline: "none",
// //     backgroundColor: "#ffffff",
// //     color: "#0f172a",
// //     boxSizing: "border-box",
// //   },
// 
// //   grid: {
// //     display: "grid",
// //     gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
// //     gap: "16px",
// //   },
// //   card: {
// //     padding: "20px",
// //     backgroundColor: "#ffffff",
// //     borderRadius: "12px",
// //     border: "1px solid #e2e8f0",
// //     display: "flex",
// //     flexDirection: "column",
// //     justifyContent: "space-between",
// //   },
// //   cardHeader: {
// //     display: "flex",
// //     justifyContent: "space-between",
// //     alignItems: "flex-start",
// //     marginBottom: "8px",
// //   },
// //   cardTitle: {
// //     margin: 0,
// //     fontSize: "16px",
// //     fontWeight: "600",
// //     color: "#0f172a",
// //   },
// //   serviceText: { margin: "0 0 16px 0", fontSize: "13px", color: "#64748b" },
// //   cardFooter: {
// //     display: "flex",
// //     justifyContent: "space-between",
// //     alignItems: "center",
// //     paddingTop: "12px",
// //     borderTop: "1px solid #f1f5f9",
// //   },
// //   metaText: { fontSize: "12px", color: "#94a3b8" },
// //   budgetText: { fontSize: "14px", fontWeight: "600", color: "#0f172a" },
// 
// //   emptyState: {
// //     textAlign: "center",
// //     padding: "48px 0",
// //     color: "#94a3b8",
// //     fontSize: "14px",
// //   },
// //   errorBanner: {
// //     padding: "10px 14px",
// //     backgroundColor: "#fef2f2",
// //     color: "#dc2626",
// //     borderRadius: "8px",
// //     fontSize: "13px",
// //     marginBottom: "16px",
// //   },
// // };
// 
// // export default App;
// 

// ============================================================
// STEP 1.10 - ROUTER SETUP (App entry point)
// Old default App.jsx code is commented out above (zero se rebuild).
// ============================================================

import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';
import RoleGuard from './components/RoleGuard';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import LeadNew from './pages/LeadNew';
import LeadEdit from './pages/LeadEdit';
import LeadDetail from './pages/LeadDetail';
import Performance from './pages/Performance';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/leads/new" element={<LeadNew />} />
            <Route path="/leads/:id" element={<LeadDetail />} />
            <Route path="/leads/:id/edit" element={<LeadEdit />} />

            <Route
              element={<RoleGuard allowed={['admin', 'manager']} />}
            >
              <Route path="/performance" element={<Performance />} />
            </Route>
            {/*
              Step 4 me: /leads/new, /leads/:id
              Step 5 me: manager/admin pages — RoleGuard wrapper:
              <Route element={<RoleGuard allowed={['admin', 'manager']} />}>
                <Route path="/unassigned" element={...} />
                <Route path="/performance" element={...} />
              </Route>
            */}
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;