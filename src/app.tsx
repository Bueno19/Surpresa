import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, MapPin, Music, MessageCircleHeart, LockKeyhole, Play, Pause, Volume2, Lock, ChevronRight, Star, Smile, Coffee, Clock, Sun, Cloud, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { dadosDoSite } from './dados'; 
import { supabase } from './supabase'; 

const ParticulasMagicas = () => {
  const particulas = Array.from({ length: 20 });
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, overflow: 'hidden' }}>
      {particulas.map((_, i) => (
        <div key={i} className="particula" style={{ left: `${Math.random() * 100}%`, width: `${Math.random() * 4 + 2}px`, height: `${Math.random() * 4 + 2}px`, animationDelay: `${Math.random() * 5}s`, animationDuration: `${Math.random() * 10 + 10}s`, boxShadow: '0 0 10px rgba(255, 77, 133, 0.8)' }} />
      ))}
    </div>
  );
};

const ContadorAoVivo = ({ dataInicio }: { dataInicio: string }) => {
  const [tempo, setTempo] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0 });
  useEffect(() => {
    const calcularTempo = () => {
      const diferenca = new Date().getTime() - new Date(dataInicio).getTime();
      if (diferenca > 0) {
        setTempo({
          dias: Math.floor(diferenca / (1000 * 60 * 60 * 24)),
          horas: Math.floor((diferenca % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutos: Math.floor((diferenca % (1000 * 60 * 60)) / (1000 * 60)),
          segundos: Math.floor((diferenca % (1000 * 60)) / 1000)
        });
      }
    };
    calcularTempo();
    const intervalo = setInterval(calcularTempo, 1000); 
    return () => clearInterval(intervalo);
  }, [dataInicio]);
  return (
    <div className="contador-grid">
      <div className="contador-box"><span className="contador-numero">{tempo.dias}</span><span className="contador-label">Dias</span></div>
      <div className="contador-box"><span className="contador-numero">{tempo.horas.toString().padStart(2, '0')}</span><span className="contador-label">Horas</span></div>
      <div className="contador-box"><span className="contador-numero">{tempo.minutos.toString().padStart(2, '0')}</span><span className="contador-label">Min</span></div>
      <div className="contador-box"><span className="contador-numero">{tempo.segundos.toString().padStart(2, '0')}</span><span className="contador-label">Seg</span></div>
    </div>
  );
};

export default function App() {
  const [isRevealed, setIsRevealed] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [msgAtual, setMsgAtual] = useState(0); 
  const [memoriasDesbloqueadas, setMemoriasDesbloqueadas] = useState<number[]>([]); 
  
  // 🔥 NOVO ESTADO: Guarda quais confissões estão abertas
  const [confissoesAbertas, setConfissoesAbertas] = useState<number[]>([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [progresso, setProgresso] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [secretClicks, setSecretClicks] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    const buscarCliques = async () => {
      const { count, error } = await supabase.from('cliques').select('*', { count: 'exact', head: true });
      if (!error && count !== null) setClicks(count);
    };
    buscarCliques();
  }, []);

  const handleReveal = () => {
    setIsRevealed(true);
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => console.log("Áudio bloqueado."));
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause(); else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novoVolume = parseFloat(e.target.value);
    setVolume(novoVolume);
    if (audioRef.current) audioRef.current.volume = novoVolume;
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgresso((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novoProgresso = parseFloat(e.target.value);
    setProgresso(novoProgresso);
    if (audioRef.current) audioRef.current.currentTime = (audioRef.current.duration / 100) * novoProgresso;
  };

  const handleInteraction = async () => {
    setClicks(prev => prev + 1);
    await supabase.from('cliques').insert([{ mensagem: 'Ela viu a surpresa e clicou no botão de coração!' }]);
  };

  const handleSecretClick = () => {
    setSecretClicks(prev => {
      const novo = prev + 1;
      if (novo >= 5) { setShowAdmin(true); return 0; }
      return novo;
    });
    setTimeout(() => setSecretClicks(0), 3000); 
  };

  const avancarMensagem = () => {
    if (msgAtual < dadosDoSite.mensagens.length - 1) setMsgAtual(msgAtual + 1);
  };

  const desbloquearMemoria = (index: number) => {
    if (!memoriasDesbloqueadas.includes(index)) setMemoriasDesbloqueadas([...memoriasDesbloqueadas, index]);
  };

  // Abre ou fecha a confissão
  const toggleConfissao = (index: number) => {
    if (confissoesAbertas.includes(index)) {
      setConfissoesAbertas(confissoesAbertas.filter(i => i !== index));
    } else {
      setConfissoesAbertas([...confissoesAbertas, index]);
    }
  };

  const getIcone = (index: number) => {
    switch (index) {
      case 0: return <Music size={20} />; case 1: return <Smile size={20} />; case 2: return <Coffee size={20} />;
      case 3: return <Star size={20} />; case 4: return <Sun size={20} />; case 5: return <Cloud size={20} />;
      default: return <Heart size={20} />;
    }
  };

  return (
    <div className="container-principal">
      <div className="background-animado" />
      <ParticulasMagicas />
      <div onClick={handleSecretClick} style={{ position: 'fixed', top: 0, right: 0, width: '80px', height: '80px', zIndex: 999 }} />

      <AnimatePresence>
        {showAdmin && (
          <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
            style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.85)', border: '1px solid #ff4d85', borderRadius: '15px', padding: '20px', zIndex: 1000, width: '90%', maxWidth: '400px', backdropFilter: 'blur(10px)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ color: '#ff4d85', display: 'flex', alignItems: 'center', gap: '8px', margin: 0, fontSize: '1.2rem' }}><LockKeyhole size={18} /> Painel Dev</h3>
              <button onClick={() => setShowAdmin(false)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer' }}>&times;</button>
            </div>
            <p style={{ color: 'white', fontSize: '0.9rem' }}>Cliques totais: <strong>{clicks}</strong></p>
          </motion.div>
        )}
      </AnimatePresence>

      <audio ref={audioRef} loop onTimeUpdate={handleTimeUpdate}>
        <source src={dadosDoSite.musica.arquivoUrl} type="audio/mpeg" />
      </audio>

      <AnimatePresence>
        {!isRevealed ? (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -50, filter: "blur(10px)" }} transition={{ duration: 1 }}
            style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}>
              <Heart size={70} color="#ff4d85" fill="#ff4d85" style={{ marginBottom: '24px', filter: 'drop-shadow(0 0 30px rgba(255,77,133,0.9))' }} />
            </motion.div>
            <h1 className="titulo-intro">Fiz algo para você...</h1>
            <p className="subtitulo-intro">Coloque seus fones de ouvido e respire fundo.</p>
            <button onClick={handleReveal} className="btn-revelar"><Sparkles size={22} color="#ff4d85" /><span>Revelar Surpresa</span></button>
          </motion.div>
        ) : (
          <motion.div key="content" className="conteudo-surreal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5 }}>
            <div style={{ height: '8vh' }}></div>

            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }}>
              <h2 className="titulo-card">Nossa Trilha Sonora</h2>
              <div className="spotify-player" style={{ marginTop: '20px' }}>
                <div className="spotify-info">
                  <div className={`circulo-musica ${isPlaying ? 'girar' : ''}`}><Music size={24} color="white" /></div>
                  <div><p className="player-title">{dadosDoSite.musica.titulo}</p><p className="player-sub">{dadosDoSite.musica.subtitulo}</p></div>
                </div>
                <input type="range" min="0" max="100" value={progresso || 0} onChange={handleProgressChange} style={{ marginBottom: '15px' }} />
                <div className="spotify-controles">
                  <button onClick={togglePlay} className="btn-circle">{isPlaying ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" style={{ marginLeft: '4px' }} />}</button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '50%' }}>
                    <Volume2 size={18} color="#c9b6c5" />
                    <input type="range" min="0" max="1" step="0.01" value={volume} onChange={handleVolume} />
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><MessageCircleHeart size={40} color="#ff4d85" /></div>
              <h2 className="titulo-card text-center" style={{ marginBottom: '24px' }}>Coisas que eu queria dizer</h2>
              <div className="msg-carrossel-container">
                <AnimatePresence mode="wait">
                  <motion.div key={msgAtual} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} style={{ width: '100%' }}>
                    <p className="mensagem-texto" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>"{dadosDoSite.mensagens[msgAtual]}"</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              {msgAtual < dadosDoSite.mensagens.length - 1 ? (
                <div style={{ textAlign: 'center' }}><button onClick={avancarMensagem} className="btn-proxima-msg">Ler próxima <ChevronRight size={16} style={{ display: 'inline', verticalAlign: 'middle' }}/></button></div>
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--pink-glow)', fontSize: '0.9rem', marginTop: '10px' }}>✨ Continue descendo ✨</p>
              )}
            </motion.div>

            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><Star size={36} color="#ff4d85" /></div>
              <h2 className="titulo-card text-center">Detalhes que admiro em você</h2>
              <p className="texto-mutado">Pequenas coisas que fazem você ser única.</p>
              <div className="grid-detalhes">
                {dadosDoSite.coisasQueAmo.map((item, index) => (
                  <motion.div key={index} className="detalhe-card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ duration: 0.5, delay: index * 0.15 }} whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(255, 77, 133, 0.3)" }}>
                    <div className="detalhe-icone">{getIcone(index)}</div>
                    <div>
                      <h3 className="detalhe-titulo">{item.titulo}</h3>
                      <p className="detalhe-texto">{item.texto}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* 🔥 NOVIDADE: SEÇÃO DE CONFISSÕES 🔥 */}
            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><MessageSquare size={36} color="#ff4d85" /></div>
              <h2 className="titulo-card text-center">Confissões Inéditas</h2>
              <p className="texto-mutado">Clique na pergunta para descobrir o que eu nunca disse...</p>
              
              <div style={{ marginTop: '20px' }}>
                {dadosDoSite.confissoes.map((item, index) => {
                  const isAberta = confissoesAbertas.includes(index);
                  return (
                    <motion.div key={index} className="confissao-card" onClick={() => toggleConfissao(index)}
                      initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <h4 className="confissao-pergunta">
                        {item.pergunta}
                        {isAberta ? <ChevronUp size={18} color="#ff4d85" /> : <ChevronDown size={18} color="#ff4d85" />}
                      </h4>
                      <AnimatePresence>
                        {isAberta && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                            <p className="confissao-resposta">{item.resposta}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}><MapPin size={36} color="#ff4d85" /></div>
              <h2 className="titulo-card">Nossa História</h2>
              <p className="texto-mutado">Momentos que guardo com carinho...</p>
              <div className="timeline-container">
                {dadosDoSite.linhaDoTempo.map((item, index) => {
                  const isDesbloqueada = memoriasDesbloqueadas.includes(index);
                  return (
                    <motion.div key={index} className="timeline-item" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}>
                      <div className="timeline-dot" style={{ background: isDesbloqueada ? 'var(--pink-glow)' : '#555', boxShadow: isDesbloqueada ? '0 0 10px var(--pink-glow)' : 'none' }}></div>
                      <div style={{ position: 'relative', minHeight: '150px' }}>
                        <div className={isDesbloqueada ? 'memoria-revelada' : 'memoria-oculta'}>
                          <p className="timeline-date" style={{ color: isDesbloqueada ? 'var(--pink-glow)' : '#888' }}>{item.date}</p>
                          <h3 className="timeline-title">{item.title}</h3>
                          <p style={{ color: '#e8dae3', fontSize: '0.9rem', lineHeight: '1.6' }}>{item.text}</p>
                          {/* Verifica se o link é válido antes de tentar mostrar a imagem (Para evitar erro enquanto você cola os seus) */}
                          {item.img !== "COLOQUE_SEU_GIF_AQUI" && (
                            <img src={item.img} alt={item.title} className="timeline-img" />
                          )}
                        </div>
                        {!isDesbloqueada && (
                          <div className="overlay-bloqueio" onClick={() => desbloquearMemoria(index)}>
                            <p style={{ color: 'white', marginBottom: '10px', fontSize: '0.9rem', fontWeight: 300 }}>Memória Bloqueada</p>
                            <button className="btn-desbloquear"><Lock size={18} /> Revelar Momento</button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            <motion.div className="glass-card card-padding" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}><Clock size={36} color="#ff4d85" /></div>
              <h2 className="titulo-card text-center">Tempo com você</h2>
              <p className="texto-mutado">Contando cada segundo desde o nosso primeiro beijo...</p>
              <ContadorAoVivo dataInicio={dadosDoSite.dataPrimeiroBeijo} />
            </motion.div>

            <motion.div className="glass-card card-padding text-center" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: '80px' }}>
              <h2 style={{ color: 'white', fontSize: '1.8rem', marginBottom: '16px', fontFamily: "'Playfair Display', serif" }}>Deixe um sinal ✨</h2>
              <p className="texto-mutado" style={{ marginBottom: '32px' }}>Se você chegou até aqui, clica no botão abaixo. Quero saber que você viu tudo.</p>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleInteraction} className="btn-final">
                <Heart size={24} fill="white" />
                Recebi a surpresa! ({clicks})
              </motion.button>
              <AnimatePresence>
                {clicks > 0 && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto', marginTop: '16px' }} className="msg-sucesso">
                    Obrigado por ver! Já guardei esse carinho aqui. 🥰
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}