import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Check, Circle, AlertCircle, Info, Lock, ChevronLeft, ArrowRight, Dog, Cat, Heart } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs) {
  return twMerge(clsx(inputs))
}

// ──────────────── Components ────────────────

const Input = ({ label, id, error, success, type = 'text', showToggle, isShown, onToggle, ...props }) => (
  <div className="w-full space-y-1.5 group">
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 group-focus-within:text-sage-600 transition-colors">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        type={showToggle ? (isShown ? 'text' : 'password') : type}
        className={cn(
          "fm-input w-full px-4 py-2.5 bg-white border-1.5 rounded-xl outline-none transition-all duration-200 font-body text-gray-800 placeholder:text-gray-400 focus:ring-4 focus:ring-sage-100",
          error ? "border-red-500 focus:border-red-500" : 
          success ? "border-sage-500 focus:border-sage-500" : 
          "border-sage-200 focus:border-sage-500 hover:border-sage-300"
        )}
        {...props}
      />
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-sage-600 focus:outline-none transition-colors"
        >
          {isShown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}
    </div>
    <AnimatePresence>
      {(error || success) && (
        <motion.span
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className={cn("block text-[0.78rem] px-1", error ? "text-red-500" : "text-sage-600")}
        >
          {error || success}
        </motion.span>
      )}
    </AnimatePresence>
  </div>
)

const Button = ({ variant = 'primary', className, ...props }) => {
  const variants = {
    primary: "bg-sage-500 text-white hover:bg-sage-600 shadow-sage-200/50 hover:shadow-sage-200/80 active:scale-98 disabled:bg-sage-300 disabled:shadow-none",
    danger: "bg-red-500 text-white hover:bg-red-600 hover:shadow-red-200/50 active:scale-98",
    ghost: "bg-transparent text-sage-600 hover:bg-sage-50 active:scale-98"
  }
  return (
    <button 
      className={cn(
        "w-full px-8 py-3.5 rounded-full font-bold text-sm tracking-wide shadow-lg transition-all duration-200 disabled:cursor-not-allowed uppercase",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

const Alert = ({ type = 'error', title, children }) => {
  const styles = {
    error: "bg-red-50 border-red-200 text-red-900",
    warn: "bg-amber-50 border-amber-200 text-amber-900",
    ok: "bg-sage-50 border-sage-200 text-sage-900"
  }
  const icons = {
    error: <AlertCircle size={20} className="text-red-500" />,
    warn: <Lock size={20} className="text-amber-500" />,
    ok: <Check size={20} className="text-sage-500" />
  }
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("p-4 rounded-2xl border flex gap-3 shadow-sm", styles[type])}
    >
      <div className="shrink-0 mt-0.5">{icons[type]}</div>
      <div className="space-y-1">
        {title && <p className="font-bold text-sm leading-tight">{title}</p>}
        <div className="text-sm opacity-90 leading-relaxed">{children}</div>
      </div>
    </motion.div>
  )
}

// ──────────────── MOCK DATA ────────────────
const MOCK_USERS = [
  { email: 'admin@furmatch.co',   password: 'Admin123!', suspended: false },
  { email: 'suspendido@test.com', password: 'Test123!',  suspended: true  },
];

export default function App() {
  const [page, setPage] = useState('signup') // signup, login, verify, suspended, forgot
  const [sessionUsers, setSessionUsers] = useState([])
  const [targetEmail, setTargetEmail] = useState('') // For verification screen

  // ──── Form States ────
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirm: '',
    role: 'albergue',
    terms: false,
    remember: false
  })
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [isBlocking, setIsBlocking] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [countdown, setCountdown] = useState(null)
  const [globalError, setGlobalError] = useState('')

  // ──── Validations ────
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const score = [
    formData.password.length >= 8,
    /[A-Z]/.test(formData.password),
    /[0-9]/.test(formData.password),
    /[^A-Za-z0-9]/.test(formData.password)
  ].filter(Boolean).length

  const signupValid = EMAIL_RE.test(formData.email) && score >= 3 && formData.password === formData.confirm && formData.terms

  // ──── Handlers ────
  const navigate = (p) => {
    setPage(p)
    setGlobalError('')
  }

  const handleSignup = (e) => {
    e.preventDefault()
    if (!signupValid) return
    const allEmails = [...MOCK_USERS, ...sessionUsers].map(u => u.email)
    if (allEmails.includes(formData.email)) {
      setGlobalError('Este correo ya está registrado')
      return
    }
    setSessionUsers([...sessionUsers, { ...formData, suspended: false }])
    setTargetEmail(formData.email)
    navigate('verify')
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (isBlocking) return

    setGlobalError('')
    if (!EMAIL_RE.test(formData.email)) {
      setGlobalError('Formato de correo inválido')
      return
    }
    if (!formData.password) {
      setGlobalError('Ingresa tu contraseña')
      return
    }

    const user = [...MOCK_USERS, ...sessionUsers].find(u => u.email === formData.email)
    
    if (!user) {
      failAttempt('El correo no está registrado')
      return
    }
    if (user.suspended) {
      navigate('suspended')
      return
    }
    if (user.password !== formData.password) {
      failAttempt('Contraseña incorrecta')
      return
    }

    // Success
    alert(`¡Bienvenido a FurMatch!\n\nUsuario: ${formData.email}\nRedirect al dashboard...`)
  }

  const failAttempt = (msg) => {
    const newAttempts = attempts + 1
    setAttempts(newAttempts)
    setGlobalError(msg)
    if (newAttempts >= 3) {
      setIsBlocking(true)
      setCountdown(1 * 60) // 1 minute for demo
    }
  }

  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      setIsBlocking(false)
      setAttempts(0)
      setCountdown(null)
      return
    }
    const timer = setInterval(() => setCountdown(c => c - 1), 1000)
    return () => clearInterval(timer)
  }, [countdown])

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${m}:${sec}`
  }

  return (
    <div className="flex min-h-screen bg-sage-50/30 overflow-hidden font-body relative">
      <AnimatePresence>
        {/* Decorative Floating Blobs */}
        <motion.div 
          className="absolute -top-24 -left-20 w-96 h-96 bg-sage-200/40 rounded-full blur-3xl pointer-events-none"
          animate={{ scale: [1, 1.2, 1], x: [0, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div 
          className="absolute top-1/2 -right-40 w-[30rem] h-[30rem] bg-sage-200/30 rounded-full blur-3xl pointer-events-none"
          animate={{ scale: [1.1, 1, 1.1], y: [0, -40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        />
      </AnimatePresence>

      <div className="flex w-full max-w-[1440px] mx-auto overflow-hidden">
        
        {/* HERO (Desktop Only) */}
        <section className="hidden md:flex flex-1 flex-col justify-between p-12 lg:p-16 relative overflow-hidden bg-white/50 backdrop-blur-sm">
          <header className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sage-100 rounded-xl flex items-center justify-center text-sage-600 shadow-sm border border-sage-200">
               <Dog size={24} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-gray-900 underline decoration-sage-300 decoration-4 underline-offset-4">FurMatch</span>
          </header>

          <div className="relative z-10 space-y-8">
            <motion.h1 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-6xl md:text-7xl lg:text-8xl font-display font-bold leading-[0.9] text-gray-900 selection:bg-sage-200"
            >
              Encuentra<br />
              tu <span className="italic font-normal text-sage-500 drop-shadow-sm inline-block transform -rotate-1">match</span>
            </motion.h1>
            <p className="max-w-md text-gray-500 text-lg leading-relaxed font-light">
              Donde cada patita encuentra un hogar y cada corazón un compañero incondicional.
            </p>
          </div>

          <footer className="mt-8 flex items-center gap-4 text-sm text-gray-400 font-medium">
            <span className="w-12 h-px bg-gray-200" />
            <span>MÁS DE 5,000 MASCOTAS ADOPTADAS</span>
          </footer>

          {/* Big Mascot Icons */}
          <div className="absolute right-0 bottom-0 pointer-events-none translate-x-12 translate-y-12 select-none opacity-20 transform hover:scale-105 transition-transform duration-700">
            <div className="relative">
              <span className="text-[18rem] lg:text-[22rem] leading-none block transform -rotate-12">🐾</span>
              <motion.div 
                className="absolute -top-10 -left-10 text-[10rem]"
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                🐈
              </motion.div>
            </div>
          </div>
        </section>

        {/* SIDE AUTH PANEL */}
        <main className="w-full md:w-[500px] lg:w-[560px] bg-sage-100/40 backdrop-blur-xl border-l border-white/40 flex flex-col justify-center px-8 sm:px-12 py-12 relative overflow-y-auto scrollbar-hide">
          <div className="absolute top-4 right-4 text-7xl opacity-5 pointer-events-none select-none">🦴</div>
          <div className="absolute bottom-4 left-4 text-7xl opacity-5 pointer-events-none select-none">🧶</div>

          <div className="max-w-[420px] mx-auto w-full space-y-8 relative">
            
            <AnimatePresence mode="wait">
              
              {/* ══ SIGNUP ══ */}
              {page === 'signup' && (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="text-center space-y-2">
                    <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900 underline decoration-sage-300 decoration-3 underline-offset-8">Crea tu cuenta</h2>
                    <p className="text-sm text-gray-500 font-medium">Une fuerzas por el bienestar animal</p>
                  </div>

                  <div className="flex gap-4">
                    {[
                      { id: 'albergue', label: 'Albergue', icon: '🏠' },
                      { id: 'adoptante', label: 'Adoptante', icon: '🧑‍🤝‍🐕' }
                    ].map(role => (
                      <button
                        key={role.id}
                        onClick={() => setFormData(f => ({ ...f, role: role.id }))}
                        className={cn(
                          "flex-1 p-5 rounded-2xl border-2 transition-all duration-300 text-center space-y-3 group",
                          formData.role === role.id 
                            ? "bg-white border-sage-500 shadow-xl shadow-sage-200/50 scale-105" 
                            : "bg-sage-50/50 border-sage-200 hover:border-sage-400 hover:bg-white"
                        )}
                      >
                        <div className="text-4xl group-hover:scale-110 transition-transform duration-300">{role.icon}</div>
                        <span className="block text-xs font-bold uppercase tracking-wider text-gray-600">{role.label}</span>
                      </button>
                    ))}
                  </div>

                  {globalError && <Alert type="error">{globalError}</Alert>}

                  <form className="space-y-5" onSubmit={handleSignup}>
                    <Input 
                      label="Correo Electrónico"
                      id="su-email"
                      type="email"
                      placeholder="hola@ejemplo.com"
                      value={formData.email}
                      onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                      success={formData.email && EMAIL_RE.test(formData.email) ? '✓ Correo disponible' : null}
                    />
                    
                    <div className="space-y-4">
                      <Input 
                        label="Contraseña"
                        id="su-pw"
                        placeholder="••••••••"
                        showToggle
                        isShown={showPw}
                        onToggle={() => setShowPw(!showPw)}
                        value={formData.password}
                        onChange={e => setFormData(f => ({ ...f, password: e.target.value }))}
                        error={formData.password && score < 1 ? 'Mínimo 8 caracteres' : null}
                      />
                      
                      {/* Strength Bars */}
                      <div className="flex gap-1 px-1">
                        {[1, 2, 3, 4].map(i => (
                          <div 
                            key={i} 
                            className={cn(
                              "h-1.5 flex-1 rounded-full transition-all duration-500",
                              i <= score 
                                ? ['bg-red-400', 'bg-amber-400', 'bg-sage-300', 'bg-sage-500'][score-1] 
                                : "bg-gray-200"
                            )} 
                          />
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.72rem] font-medium">
                        {[
                          { ok: formData.password.length >= 8, label: '8+ Caracteres' },
                          { ok: /[A-Z]/.test(formData.password), label: 'Una Mayúscula' },
                          { ok: /[0-9]/.test(formData.password), label: 'Un Número' },
                          { ok: /[^A-Za-z0-9]/.test(formData.password), label: 'Especial (#@!)' }
                        ].map((req, i) => (
                          <div key={i} className={cn("flex items-center gap-1.5", req.ok ? "text-sage-600" : "text-gray-400")}>
                            {req.ok ? <Check size={12} strokeWidth={4} /> : <Circle size={10} />}
                            {req.label}
                          </div>
                        ))}
                      </div>
                    </div>

                    <Input 
                      label="Confirmar Contraseña"
                      id="su-pw2"
                      placeholder="••••••••"
                      showToggle
                      isShown={showConfirm}
                      onToggle={() => setShowConfirm(!showConfirm)}
                      value={formData.confirm}
                      onChange={e => setFormData(f => ({ ...f, confirm: e.target.value }))}
                      error={formData.confirm && formData.password !== formData.confirm ? 'Las contraseñas no coinciden' : null}
                      success={formData.confirm && formData.password === formData.confirm ? '✓ Coinciden' : null}
                    />

                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        className="mt-1 w-5 h-5 rounded-md border-2 border-sage-300 text-sage-500 focus:ring-sage-200 transition-all cursor-pointer"
                        checked={formData.terms}
                        onChange={e => setFormData(f => ({ ...f, terms: e.target.checked }))}
                      />
                      <span className="text-xs text-gray-500 leading-relaxed font-medium transition-colors group-hover:text-gray-700">
                        Acepto los <span className="text-sage-600 font-bold hover:underline">Términos</span> y la <span className="text-sage-600 font-bold hover:underline">Política de Privacidad</span> de FurMatch
                      </span>
                    </label>

                    <Button disabled={!signupValid} type="submit" className="flex items-center justify-center gap-2 group">
                      Registrarme <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </form>

                  <p className="text-center text-sm font-medium text-gray-400">
                    ¿Ya tienes una cuenta? <button className="text-sage-600 font-bold hover:underline" onClick={() => navigate('login')}>Inicia Sesión</button>
                  </p>
                </motion.div>
              )}

              {/* ══ LOGIN ══ */}
              {page === 'login' && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <div className="text-center space-y-2">
                    <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900 underline decoration-sage-300 decoration-3 underline-offset-8">¡Qué bueno verte!</h2>
                    <p className="text-sm text-gray-500 font-medium">Ingresa para continuar</p>
                  </div>

                  {isBlocking && (
                    <Alert type="warn" title="Cuenta Bloqueada Temporalmente">
                      Too many attempts. Reintentar en <span className="font-display font-bold text-lg">{formatTime(countdown)}</span>
                    </Alert>
                  )}

                  {!isBlocking && globalError && <Alert type="error">{globalError}</Alert>}

                  <form className={cn("space-y-6", isBlocking && "opacity-40 pointer-events-none grayscale")} onSubmit={handleLogin}>
                    <Input 
                      label="Correo Electrónico"
                      id="li-email"
                      type="email"
                      placeholder="correo@albergue.co"
                      value={formData.email}
                      onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                    />

                    <div className="space-y-2">
                      <Input 
                        label="Contraseña"
                        id="li-pw"
                        placeholder="••••••••"
                        showToggle
                        isShown={showPw}
                        onToggle={() => setShowPw(!showPw)}
                        value={formData.password}
                        onChange={e => setFormData(f => ({ ...f, password: e.target.value }))}
                      />
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded border-sage-300 text-sage-500 focus:ring-offset-0 focus:ring-0" 
                            checked={formData.remember}
                            onChange={e => setFormData(f => ({ ...f, remember: e.target.checked }))}
                          />
                          <span className="text-xs text-gray-500 font-bold group-hover:text-gray-700">Recordarme</span>
                        </label>
                        <button type="button" className="text-xs text-sage-600 font-bold hover:underline" onClick={() => navigate('forgot')}>
                          ¿Olvidaste tu contraseña?
                        </button>
                      </div>
                    </div>

                    <Button type="submit">Ingresar</Button>
                  </form>

                  <p className="text-center text-sm font-medium text-gray-400">
                    ¿Eres nuevo por aquí? <button className="text-sage-600 font-bold hover:underline" onClick={() => navigate('signup')}>Crea tu cuenta</button>
                  </p>
                </motion.div>
              )}

              {/* ══ VERIFY ══ */}
              {page === 'verify' && (
                <motion.div
                  key="verify"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-8 text-center"
                >
                  <div className="w-24 h-24 bg-white rounded-3xl shadow-xl shadow-sage-200/50 mx-auto flex items-center justify-center text-5xl animate-bounce">
                    📬
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-display text-3xl font-bold text-gray-900">¡Casi listo!</h2>
                    <p className="text-sm text-gray-500 leading-relaxed font-medium">
                      Enviamos un código mágico a<br />
                      <strong className="text-gray-800 font-bold px-2 py-1 bg-sage-50 rounded-lg">{targetEmail}</strong>
                    </p>
                  </div>

                  <Alert type="ok">
                    Si no lo ves, revisa tu carpeta de <strong>Spam</strong> o correos electrónicos no deseados.
                  </Alert>

                  <div className="space-y-4 text-left">
                    {[
                      { step: 1, text: "Abre tu correo de FurMatch." },
                      { step: 2, text: 'Pulsa el botón "Verificar Cuenta".' },
                      { step: 3, text: "¡Recibe todo el amor🐾!" }
                    ].map(s => (
                      <div key={s.step} className="flex gap-4 items-center p-3 bg-white/50 rounded-2xl border border-white">
                        <span className="w-8 h-8 rounded-full bg-sage-100 text-sage-600 font-bold flex items-center justify-center text-sm">{s.step}</span>
                        <p className="text-sm text-gray-600 font-medium">{s.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <Button variant="primary">Reenviar Correo</Button>
                    <Button variant="ghost" onClick={() => navigate('login')} className="flex items-center justify-center gap-2">
                      <ChevronLeft size={16} /> Volver al Inicio
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* ══ SUSPENDED ══ */}
              {page === 'suspended' && (
                <motion.div
                  key="suspended"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-8 text-center"
                >
                   <div className="w-24 h-24 bg-red-100 rounded-3xl shadow-xl shadow-red-200/50 mx-auto flex items-center justify-center text-5xl">
                    ⛔
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-display text-3xl font-bold text-gray-900 leading-tight">Cuenta Suspendida</h2>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed">
                      Lamentamos informarte que tu acceso ha sido restringido temporalmente.
                    </p>
                  </div>

                  <Alert type="error" title="Motivo del Bloqueo">
                    Actividad sospechosa o incumplimiento de los lineamientos de bienestar animal.
                  </Alert>

                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-left">
                    <Info size={20} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800 leading-relaxed font-medium">
                      Si crees que se trata de un error, puedes solicitar una revisión detallada enviando evidencia a soporte.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <Button variant="danger">Contactar Soporte</Button>
                    <button className="text-sm font-bold text-gray-400 hover:text-sage-600 transition-colors" onClick={() => navigate('login')}>
                      Cerrar Sesión
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ══ FORGOT ══ */}
              {page === 'forgot' && (
                <motion.div
                  key="forgot"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <button onClick={() => navigate('login')} className="text-gray-400 hover:text-sage-600 transition-colors flex items-center gap-2 font-bold text-sm tracking-wide">
                    <ChevronLeft size={18} /> VOLVER
                  </button>

                  <div className="text-center space-y-3">
                    <div className="text-5xl">🔑</div>
                    <h2 className="font-display text-3xl font-bold text-gray-900 tracking-tight">Recuperar acceso</h2>
                    <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-[280px] mx-auto">
                      Ingresa tu correo y te enviaremos una llave mágica🐾.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <Input 
                      label="Correo Electrónico"
                      id="forgot-email"
                      placeholder="ejemplo@correo.com"
                    />
                    <Button onClick={() => {
                      alert('Enlace de recuperación enviado.')
                      navigate('login')
                    }}>Enviar enlace</Button>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  )
}
