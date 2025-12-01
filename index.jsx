import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Database, 
  BrainCircuit, 
  Server, 
  Search, 
  Lock, 
  FileText, 
  CheckCircle, 
  ArrowRight,
  Play,
  Info,
  Code,
  Briefcase,
  Terminal,
  UserCheck
} from 'lucide-react';

// --- Composants UI de base ---

const Card = ({ children, className = "", onClick, active, statusColor = "blue" }) => (
  <div 
    onClick={onClick}
    className={`
      relative p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer shadow-sm group
      ${active 
        ? `border-${statusColor}-600 bg-${statusColor}-50 shadow-md scale-105 ring-2 ring-${statusColor}-200` 
        : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md'
      }
      ${className}
    `}
  >
    {children}
  </div>
);

const Badge = ({ children, type = "default" }) => {
  const styles = {
    default: "bg-slate-100 text-slate-600",
    amber: "bg-amber-100 text-amber-700 border border-amber-200",
    success: "bg-green-100 text-green-700 border border-green-200",
    security: "bg-red-50 text-red-700 border border-red-200",
    tech: "bg-slate-800 text-slate-100 border border-slate-600 font-mono"
  };
  return (
    <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md ${styles[type]}`}>
      {children}
    </span>
  );
};

// --- Données du projet (Mises à jour pour PSCL FAL USA) ---

const architectureData = {
  users: {
    title: "Accès Utilisateurs",
    icon: <Users className="w-6 h-6 text-blue-600" />,
    status: "Entrée Sécurisée",
    color: "blue",
    business: {
      summary: "Un accès simple et unifié pour tous les acteurs du projet.",
      points: [
        "Accès universel : Employés Airbus & Sous-traitants autorisés.",
        "Zéro installation : Pas de VPN complexe à configurer.",
        "Expérience fluide : Connexion avec le compte Airbus habituel."
      ]
    },
    technical: {
      summary: "Authentification standardisée via Identity Provider (IdP).",
      stack: ["HTTPS/TLS 1.3", "Airbus Identity (SSO)", "Google Accounts"],
      points: [
        "Requêtes HTTPS chiffrées.",
        "Transmission du JWT (Identity Token) à chaque étape.",
        "Ségrégation logique : Les sous-traitants n'ont pas d'accès direct au Drive, seulement à l'App."
      ]
    }
  },
  iap: {
    title: "Identity Aware Proxy (IAP)",
    icon: <ShieldCheck className="w-6 h-6 text-red-600" />,
    status: "Firewall Applicatif",
    color: "red",
    business: {
      summary: "Le 'Vigile Numérique' qui protège l'application.",
      points: [
        "Sécurité maximale : Bloque tout accès non autorisé avant même d'atteindre l'IA.",
        "Gestion facile : On ajoute les emails des utilisateurs autorisés (Whitelist).",
        "Conformité : Respecte les standards de sécurité Airbus 'Amber'."
      ]
    },
    technical: {
      summary: "Proxy inversé géré par Google (Zero Trust Access).",
      stack: ["Cloud IAM", "OAuth 2.0", "Load Balancer"],
      points: [
        "Context-Aware Access : Vérifie l'identité + le contexte (IP, Device).",
        "Header Injection : Injecte 'X-Goog-Authenticated-User-Email' vers le backend.",
        "Deny-by-default : Configuration par défaut fermée."
      ]
    }
  },
  app: {
    title: "App Chat (Cloud Run)",
    icon: <Server className="w-6 h-6 text-indigo-600" />,
    status: "Orchestrateur RAG",
    color: "indigo",
    business: {
      summary: "L'interface de chat intelligente (Le 'ChatGPT' du projet).",
      points: [
        "Interface intuitive : Posez des questions en langage naturel.",
        "Réponses sourcées : Chaque réponse donne le lien vers le document Drive.",
        "Disponible 24/7 : Hébergé sur le cloud Airbus."
      ]
    },
    technical: {
      summary: "Conteneur Stateless hébergeant le code métier.",
      stack: ["Cloud Run", "Python (Streamlit/FastAPI)", "LangChain"],
      points: [
        "Récupère le token utilisateur depuis IAP.",
        "Construit le prompt pour le LLM.",
        "Gère l'historique de conversation (Session State).",
        "Auto-scaling : S'adapte à la charge (0 à N instances)."
      ]
    }
  },
  search: {
    title: "Vertex AI Search",
    icon: <Search className="w-6 h-6 text-purple-600" />,
    status: "Moteur Cognitif",
    color: "purple",
    business: {
      summary: "Le bibliothécaire qui respecte les secrets.",
      points: [
        "Recherche Sémantique : Comprend le sens, pas juste les mots-clés.",
        "Sécurité CRITIQUE : Ne montre JAMAIS un document que vous n'avez pas le droit de voir sur Drive.",
        "Automatique : Indexe les nouveaux fichiers du Drive en temps réel."
      ]
    },
    technical: {
      summary: "Service RAG managé avec gestion native des ACLs.",
      stack: ["Vertex AI Agent Builder", "Google Drive Connector", "Vector Embeddings"],
      points: [
        "Ingestion automatique des métadonnées (Auteur, Date).",
        "ACL Passthrough : Utilise les credentials de l'utilisateur final pour filtrer les résultats.",
        "Élimine le besoin de gérer une base vectorielle (Pinecone/Milvus) manuellement."
      ]
    }
  },
  llm: {
    title: "Gemini 1.5 (Amber)",
    icon: <BrainCircuit className="w-6 h-6 text-teal-600" />,
    status: "IA Générative",
    color: "teal",
    business: {
      summary: "Le cerveau d'Airbus (Instance Privée).",
      points: [
        "Confidentialité : Vos données ne sortent pas d'Airbus.",
        "Puissance : Analyse des centaines de pages en quelques secondes.",
        "Fiabilité : Se base uniquement sur les documents fournis (réduit les hallucinations)."
      ]
    },
    technical: {
      summary: "LLM multimodal accessible via Vertex AI API.",
      stack: ["Gemini 1.5 Pro", "Vertex AI API", "Temperature 0"],
      points: [
        "Grounding : Réponses ancrées dans les résultats de recherche.",
        "Contexte large (1M+ tokens) pour analyser des rapports entiers.",
        "Quota & Monitoring dédiés au projet GCP Airbus."
      ]
    }
  },
  drive: {
    title: "Drive Organisation",
    icon: <Database className="w-6 h-6 text-amber-600" />,
    status: "Source de Vérité",
    color: "amber",
    business: {
      summary: "Vos dossiers existants (Pas de migration nécessaire).",
      points: [
        "Source unique : On ne duplique pas les données.",
        "Organisation PSCL FAL USA : Connecté aux dossiers partagés du projet.",
        "Maintien des droits : Vous gérez les accès dans Drive comme d'habitude."
      ]
    },
    technical: {
      summary: "Dossiers Google Workspace Enterprise.",
      stack: ["Google Drive API", "Shared Drives", "Airbus Amber Data"],
      points: [
        "Pas de compte de service global (Service Account) risqué.",
        "Respecte la classification de données Amber.",
        "Source connectée en lecture seule pour l'indexeur."
      ]
    }
  }
};

// --- Scénario de Simulation (Storytelling) ---
const simulationSteps = [
  {
    step: 1,
    target: 'users',
    log: "Initialisation : L'utilisateur (Employé ou Sous-traitant) tente d'accéder à l'URL du Chatbot.",
    status: "Requête HTTPS envoyée..."
  },
  {
    step: 2,
    target: 'iap',
    log: "Sécurité (IAP) : Interception de la requête. Vérification de l'identité Airbus.",
    status: "✅ Identité Validée. 🔍 Whitelist Vérifiée."
  },
  {
    step: 3,
    target: 'app',
    log: "Application : Réception de la question 'Quelles sont les specs FAL ?'.",
    status: "Traitement de la requête..."
  },
  {
    step: 4,
    target: 'search',
    log: "Recherche Sécurisée : Vertex AI interroge l'index avec le token de l'utilisateur.",
    status: "🔍 Scan de 15,000 docs..."
  },
  {
    step: 5,
    target: 'drive',
    log: "Vérification ACLs (CRITIQUE) : Le moteur vérifie les droits d'accès sur les documents trouvés.",
    status: "🚫 2 Docs ignorés (Accès refusé). ✅ 3 Docs pertinents retenus."
  },
  {
    step: 6,
    target: 'search',
    log: "Agrégation : Vertex AI renvoie les extraits des 3 documents autorisés à l'App.",
    status: "Envoi des chunks..."
  },
  {
    step: 7,
    target: 'llm',
    log: "Génération (Gemini) : Le LLM rédige la réponse en utilisant UNIQUEMENT les 3 documents fournis.",
    status: "✍️ Rédaction de la réponse..."
  },
  {
    step: 8,
    target: 'app',
    log: "Réponse Finale : L'utilisateur reçoit la réponse avec les citations cliquables vers le Drive.",
    status: "✅ Affichage utilisateur."
  }
];

// --- Composant Principal ---

export default function GenAiRPresentation() {
  const [selectedNode, setSelectedNode] = useState('app');
  const [activeTab, setActiveTab] = useState('business'); // 'business' or 'technical'
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStepIndex, setSimStepIndex] = useState(-1);

  // Gestion de la simulation
  useEffect(() => {
    let timer;
    if (isSimulating && simStepIndex < simulationSteps.length - 1) {
      timer = setTimeout(() => {
        setSimStepIndex(prev => prev + 1);
        // Auto-select node involved in step
        if(simStepIndex >= 0) {
           setSelectedNode(simulationSteps[simStepIndex + 1].target);
        } else {
            setSelectedNode('users');
        }
      }, 2500); // 2.5s per step for reading time
    } else if (simStepIndex === simulationSteps.length - 1) {
      setTimeout(() => setIsSimulating(false), 3000);
    }
    return () => clearTimeout(timer);
  }, [isSimulating, simStepIndex]);

  const startSimulation = () => {
    setIsSimulating(true);
    setSimStepIndex(0);
    setSelectedNode('users');
  };

  const currentSimData = simStepIndex >= 0 ? simulationSteps[simStepIndex] : null;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#00205B] rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-md">
                A
            </div>
            <div>
                <h1 className="text-xl font-bold text-[#00205B]">Airbus PSCL FAL USA <span className="text-slate-300 mx-2">|</span> Assistant IA Documentaire</h1>
                <p className="text-xs text-slate-500 font-medium">Architecture GenAiR POD • Données Amber • Multi-organisations</p>
            </div>
            </div>
            
            <div className="flex flex-col items-end">
                <div className="flex gap-3 mb-1">
                    <button 
                        onClick={startSimulation}
                        disabled={isSimulating}
                        className={`
                        flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all shadow-md
                        ${isSimulating 
                            ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-[#00205B] to-blue-800 text-white hover:shadow-lg hover:scale-105 active:scale-95'
                        }
                        `}
                    >
                        {isSimulating ? (
                            <><Terminal className="animate-spin" size={16} /> Scénario en cours...</>
                        ) : (
                            <><Play size={16} fill="currentColor" /> Lancer la Démo Flux</>
                        )}
                    </button>
                </div>
                <div className="text-[10px] text-slate-400">
                    Propulsé par Yann THOBENA • AI & Digital Solutions
                </div>
            </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-1 p-6 grid grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        
        {/* Left Column: Interactive Diagram */}
        <div className="col-span-12 lg:col-span-7 flex flex-col gap-6 relative">
          
          {/* Simulation Overlay Box (Dynamic) */}
          {isSimulating && currentSimData && (
            <div className="absolute top-4 left-4 right-4 z-30 bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-xl border border-blue-500/50 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300">
                <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-mono text-blue-400 font-bold uppercase tracking-widest">
                        Étape {currentSimData.step}/{simulationSteps.length}
                    </span>
                    {currentSimData.target === 'drive' && (
                         <Badge type="security">Sécurité Critique</Badge>
                    )}
                </div>
                <p className="text-lg font-medium mb-2 leading-snug">
                    {currentSimData.log}
                </p>
                <div className="flex items-center gap-2 text-sm text-green-400 font-mono bg-black/30 p-2 rounded border border-white/10">
                    <Terminal size={14} />
                    <span>{currentSimData.status}</span>
                </div>
            </div>
          )}

          {/* Diagram Canvas */}
          <div className="relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 min-h-[600px] flex flex-col items-center justify-center overflow-hidden">
            
            {/* Background Grid for Tech Feel */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#444 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

            {/* Layer 1: Users */}
            <div className="w-full flex justify-center mb-16 relative z-10">
              <Card 
                active={selectedNode === 'users'} 
                onClick={() => setSelectedNode('users')}
                statusColor="blue"
                className="w-72 flex items-center gap-4"
              >
                <div className="p-3 rounded-full bg-blue-100 text-blue-700">
                  <Users size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Utilisateurs</h3>
                  <div className="text-xs text-slate-500">Employés & Sous-traitants</div>
                </div>
                {/* Traffic dots */}
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
                    <div className={`w-1 h-1 rounded-full bg-slate-300 ${isSimulating && currentSimData.step === 1 ? 'bg-blue-500 animate-ping' : ''}`} />
                    <div className={`w-1 h-1 rounded-full bg-slate-300 ${isSimulating && currentSimData.step === 1 ? 'bg-blue-500 animate-ping delay-75' : ''}`} />
                    <div className={`w-1 h-1 rounded-full bg-slate-300 ${isSimulating && currentSimData.step === 1 ? 'bg-blue-500 animate-ping delay-150' : ''}`} />
                </div>
              </Card>
            </div>

            {/* Layer 2: IAP */}
            <div className="w-full flex justify-center mb-16 relative z-10">
               <Card 
                active={selectedNode === 'iap'} 
                onClick={() => setSelectedNode('iap')}
                statusColor="red"
                className="w-full max-w-md border-dashed border-red-300 bg-red-50/50 flex items-center justify-between px-6 py-4"
              >
                <div className="flex items-center gap-4">
                    <ShieldCheck size={28} className="text-red-600" />
                    <div>
                        <h3 className="font-bold text-red-900">Identity Aware Proxy</h3>
                        <div className="text-xs text-red-700">Contrôle d'accès & Whitelist</div>
                    </div>
                </div>
                <div className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse"></div>
              </Card>
            </div>

            {/* Layer 3: Core Logic Grid */}
            <div className="w-full grid grid-cols-3 gap-4 mb-16 relative z-10">
              
              {/* App */}
              <Card 
                active={selectedNode === 'app'} 
                onClick={() => setSelectedNode('app')}
                statusColor="indigo"
                className="flex flex-col items-center text-center gap-3 pt-6 pb-4"
              >
                <Server size={32} className="text-indigo-600" />
                <div>
                    <h3 className="font-bold text-sm">WebApp Chat</h3>
                    <Badge type="tech">Cloud Run</Badge>
                </div>
              </Card>

              {/* Search Engine */}
              <Card 
                active={selectedNode === 'search'} 
                onClick={() => setSelectedNode('search')}
                statusColor="purple"
                className="flex flex-col items-center text-center gap-3 pt-6 pb-4 relative overflow-hidden"
              >
                {/* Connection lines to Drive */}
                <div className={`absolute bottom-0 w-full h-1 bg-purple-100 ${isSimulating && (currentSimData.step === 4 || currentSimData.step === 6) ? 'bg-purple-400 animate-pulse' : ''}`}></div>
                
                <Search size={32} className="text-purple-600" />
                <div>
                    <h3 className="font-bold text-sm">Moteur RAG</h3>
                    <Badge type="amber">Vertex AI</Badge>
                </div>
              </Card>

               {/* LLM */}
               <Card 
                active={selectedNode === 'llm'} 
                onClick={() => setSelectedNode('llm')}
                statusColor="teal"
                className="flex flex-col items-center text-center gap-3 pt-6 pb-4"
              >
                <BrainCircuit size={32} className="text-teal-600" />
                <div>
                    <h3 className="font-bold text-sm">Génération</h3>
                    <Badge type="amber">Gemini 1.5</Badge>
                </div>
              </Card>

              {/* Connections Horizontal */}
              <div className="absolute top-1/2 left-[20%] w-[60%] h-0.5 bg-slate-200 -z-10"></div>
            </div>

            {/* Layer 4: Data */}
            <div className="w-full flex justify-center relative z-10">
              <Card 
                active={selectedNode === 'drive'} 
                onClick={() => setSelectedNode('drive')}
                statusColor="amber"
                className="w-80 flex items-center gap-4 bg-amber-50/80 border-amber-200"
              >
                <div className="p-3 rounded-full bg-amber-100 text-amber-700">
                  <Database size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-amber-900">Google Drive Organisation</h3>
                  <div className="text-xs text-amber-700">Dossiers PSCL FAL USA (Amber)</div>
                </div>
                {/* Lock icon */}
                <div className="absolute top-2 right-2 text-amber-400/50">
                    <Lock size={16} />
                </div>
              </Card>
            </div>

            {/* Vertical connector line full height */}
            <div className="absolute left-1/2 top-20 bottom-24 w-0.5 bg-slate-200 -z-0"></div>

          </div>
        </div>

        {/* Right Column: Details Panel with Tabs */}
        <div className="col-span-12 lg:col-span-5 flex flex-col h-full">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden sticky top-24 flex flex-col h-[600px]">
            
            {/* Header of Panel */}
            <div className={`p-6 border-b border-slate-100 bg-${architectureData[selectedNode].color}-50`}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                    {architectureData[selectedNode].icon}
                    <h2 className="text-xl font-bold text-slate-900">{architectureData[selectedNode].title}</h2>
                </div>
                <Badge type="default">{architectureData[selectedNode].status}</Badge>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('business')}
                    className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'business' ? 'text-blue-700 border-b-2 border-blue-600 bg-blue-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                >
                    <Briefcase size={16} />
                    Vue Décisionnaire
                </button>
                <button 
                    onClick={() => setActiveTab('technical')}
                    className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'technical' ? 'text-slate-800 border-b-2 border-slate-800 bg-slate-100' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                >
                    <Code size={16} />
                    Vue Technique
                </button>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
                
                {activeTab === 'business' ? (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <p className="text-lg text-slate-700 mb-6 font-medium leading-relaxed">
                            {architectureData[selectedNode].business.summary}
                        </p>
                        
                        <h3 className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-4">Avantages Clés</h3>
                        <ul className="space-y-4">
                            {architectureData[selectedNode].business.points.map((point, i) => (
                                <li key={i} className="flex gap-3 bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                    <CheckCircle size={20} className={`shrink-0 text-${architectureData[selectedNode].color}-500`} />
                                    <span className="text-sm text-slate-600">{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                        <div className="bg-slate-900 text-slate-300 p-4 rounded-lg mb-6 font-mono text-xs border border-slate-700 shadow-inner">
                            <div className="flex gap-2 mb-2 text-slate-500 border-b border-slate-700 pb-2">
                                <Terminal size={12} />
                                <span>Tech Stack</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {architectureData[selectedNode].technical.stack.map((tech, i) => (
                                    <span key={i} className="bg-slate-800 px-2 py-1 rounded text-blue-300 border border-slate-700">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <p className="text-sm text-slate-700 mb-6 font-medium border-l-4 border-slate-300 pl-4">
                            {architectureData[selectedNode].technical.summary}
                        </p>

                        <h3 className="text-xs uppercase tracking-widest font-bold text-slate-400 mb-4">Implémentation</h3>
                        <ul className="space-y-3">
                            {architectureData[selectedNode].technical.points.map((point, i) => (
                                <li key={i} className="flex gap-3 text-sm text-slate-600">
                                    <ArrowRight size={16} className="shrink-0 text-slate-400 mt-0.5" />
                                    <span>{point}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

            </div>

            {/* Footer of Panel */}
            <div className="bg-slate-50 p-4 border-t border-slate-200">
                {selectedNode === 'drive' || selectedNode === 'search' ? (
                     <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-3 rounded border border-amber-200">
                        <Lock size={14} className="mt-0.5 shrink-0" />
                        Confidentialité : Les données sont traitées dans le périmètre Airbus Amber.
                     </div>
                ) : (
                    <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                        <Info size={14} />
                        Sélectionnez un composant pour voir les détails
                    </div>
                )}
            </div>
          </div>
        </div>

      </main>

    </div>
  );
}
