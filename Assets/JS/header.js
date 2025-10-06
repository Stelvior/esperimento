/**
 * HEADER.JS - CORREÇÕES APLICADAS - MENU UNIVERSAL + CARRINHO MANTIDO
 * Garante funcionamento em TODAS as páginas e mantém sistema de notificação
 */

class HeaderManager {
    constructor() {
        this.isMenuOpen = false;
        this.cartUpdateTimeout = null;
        this.init();
    }

    init() {
        this.setupMobileMenu();
        this.setupCartBadge();
        this.setupHeaderScroll();
        this.setupPerformanceOptimizations();
        
        console.log('HeaderManager inicializado - Menu universal funcionando');
    }

    /**
     * MOBILE MENU - CORREÇÃO UNIVERSAL PARA TODAS AS PÁGINAS
     */
    setupMobileMenu() {
        // CORREÇÃO: Usando seletores por classe que existem em TODAS as páginas
        this.hamburger = document.querySelector('.hamburger');
        this.mobileMenu = document.querySelector('.mobile-menu');
        this.menuOverlay = document.querySelector('.overlay');
        
        // CORREÇÃO: Elementos opcionais - não quebram se não existirem
        this.closeMenuBtn = document.querySelector('.close-menu');
        this.navLinks = document.querySelectorAll('.mobile-menu a');
        
        // CORREÇÃO: Se não encontrar elementos críticos, tenta criar
        if (!this.menuOverlay) {
            this.createMenuOverlay();
        }

        if (!this.hamburger || !this.mobileMenu) {
            console.warn('Elementos do menu mobile não encontrados - funcionalidade limitada');
            return;
        }

        this.addMenuEventListeners();
        this.setupMenuAccessibility();
    }

    // CORREÇÃO: Criar overlay se não existir
    createMenuOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        document.body.appendChild(overlay);
        this.menuOverlay = overlay;
    }

    addMenuEventListeners() {
        // CORREÇÃO: Event listeners com verificação de existência
        if (this.hamburger) {
            this.hamburger.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMenu();
            });
        }

        if (this.closeMenuBtn) {
            this.closeMenuBtn.addEventListener('click', () => this.closeMenu());
        }

        if (this.menuOverlay) {
            this.menuOverlay.addEventListener('click', () => this.closeMenu());
        }

        // CORREÇÃO: Fechar menu ao clicar em links
        if (this.navLinks.length > 0) {
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    setTimeout(() => this.closeMenu(), 300);
                });
            });
        }

        // CORREÇÃO: ESC key para fechar menu
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isMenuOpen) {
                this.closeMenu();
            }
        });

        // CORREÇÃO: Fechar menu ao redimensionar para desktop
        window.addEventListener('resize', this.debounce(() => {
            if (window.innerWidth > 768 && this.isMenuOpen) {
                this.closeMenu();
            }
        }, 250));
    }

    setupMenuAccessibility() {
        // CORREÇÃO: ARIA attributes apenas se elementos existirem
        if (this.hamburger && this.mobileMenu) {
            this.hamburger.setAttribute('aria-label', 'Abrir menu de navegação');
            this.hamburger.setAttribute('aria-expanded', 'false');
            this.hamburger.setAttribute('aria-controls', 'mobile-menu');
            this.mobileMenu.setAttribute('aria-label', 'Navegação mobile');
        }
    }

    toggleMenu() {
        this.isMenuOpen ? this.closeMenu() : this.openMenu();
    }

    openMenu() {
        // CORREÇÃO: Ativação segura dos elementos
        if (this.mobileMenu) this.mobileMenu.classList.add('active');
        if (this.menuOverlay) this.menuOverlay.classList.add('active');
        if (this.hamburger) this.hamburger.classList.add('active');

        // CORREÇÃO: Atualizar acessibilidade
        if (this.hamburger) {
            this.hamburger.setAttribute('aria-expanded', 'true');
            this.hamburger.setAttribute('aria-label', 'Fechar menu de navegação');
        }
        
        // CORREÇÃO: Prevenir scroll do body
        document.body.style.overflow = 'hidden';
        document.body.classList.add('menu-open');
        
        this.isMenuOpen = true;
    }

    closeMenu() {
        // CORREÇÃO: Desativação segura dos elementos
        if (this.mobileMenu) this.mobileMenu.classList.remove('active');
        if (this.menuOverlay) this.menuOverlay.classList.remove('active');
        if (this.hamburger) this.hamburger.classList.remove('active');

        // CORREÇÃO: Atualizar acessibilidade
        if (this.hamburger) {
            this.hamburger.setAttribute('aria-expanded', 'false');
            this.hamburger.setAttribute('aria-label', 'Abrir menu de navegação');
        }
        
        // CORREÇÃO: Restaurar scroll do body
        document.body.style.overflow = '';
        document.body.classList.remove('menu-open');
        
        this.isMenuOpen = false;
    }

    /**
     * SISTEMA DE CARRINHO - MANTIDO E OTIMIZADO
     */
    setupCartBadge() {
        this.updateCartBadge();
        
        // CORREÇÃO: Escutar atualizações do carrinho com debounce
        window.addEventListener('storage', this.debounce(() => {
            this.updateCartBadge();
        }, 100));

        // CORREÇÃO: Evento customizado para atualizações na mesma aba
        document.addEventListener('cartUpdated', this.debounce(() => {
            this.updateCartBadge();
        }, 50));

        // CORREÇÃO: Também escutar mudanças no localStorage do carrinho
        window.addEventListener('cartUpdate', this.debounce(() => {
            this.updateCartBadge();
        }, 50));
    }

    updateCartBadge() {
        const badge = document.querySelector('.cart-count');
        if (!badge) return;

        try {
            // CORREÇÃO: Compatível com diferentes chaves do localStorage
            const cart = JSON.parse(localStorage.getItem('carrinho')) || 
                         JSON.parse(localStorage.getItem('cart')) || [];
            
            const totalQty = cart.reduce((acc, item) => {
                return acc + (item.quantidade || item.quantity || item.qtd || 0);
            }, 0);
            
            // CORREÇÃO: Atualizar badge com animação
            this.animateBadgeUpdate(badge, totalQty);
            
        } catch (error) {
            console.error('Erro ao atualizar badge do carrinho:', error);
            this.hideBadge(badge);
        }
    }

    animateBadgeUpdate(badge, newCount) {
        const currentCount = parseInt(badge.textContent) || 0;
        
        if (newCount !== currentCount) {
            // Animação de atualização
            badge.classList.add('badge-updating');
            
            // Atualizar contagem
            badge.textContent = newCount > 99 ? '99+' : newCount.toString();
            
            // Feedback visual para adição
            if (newCount > currentCount && newCount > 0) {
                badge.classList.add('badge-added');
                setTimeout(() => badge.classList.remove('badge-added'), 300);
            }
            
            setTimeout(() => badge.classList.remove('badge-updating'), 150);
        }
        
        // CORREÇÃO: Mostrar/ocultar badge
        if (newCount > 0) {
            badge.classList.add('visible');
            badge.style.display = 'flex';
        } else {
            this.hideBadge(badge);
        }
    }

    hideBadge(badge) {
        badge.classList.remove('visible');
        badge.style.display = 'none';
        badge.textContent = '0';
    }

    /**
     * HEADER SCROLL - CORREÇÃO PERFORMANCE
     */
    setupHeaderScroll() {
        let lastScrollY = window.scrollY;
        let ticking = false;

        const updateHeader = () => {
            const header = document.querySelector('header');
            if (!header) return;

            const scrolled = window.scrollY > 100;
            
            if (scrolled) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // CORREÇÃO: Esconder/mostrar header no scroll
            if (window.scrollY > lastScrollY && window.scrollY > 200) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }

            lastScrollY = window.scrollY;
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(updateHeader);
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
    }

    /**
     * OTIMIZAÇÕES DE PERFORMANCE
     */
    setupPerformanceOptimizations() {
        // CORREÇÃO: Preload de recursos críticos apenas se necessário
        if (!document.querySelector('link[href*="boxicons"]')) {
            this.preloadCriticalResources();
        }
    }

    preloadCriticalResources() {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = 'https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css';
        link.as = 'style';
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
    }

    /**
     * FUNÇÕES UTILITÁRIAS - CORREÇÕES APLICADAS
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// CORREÇÃO CRÍTICA: Inicialização universal para TODAS as páginas
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar HeaderManager com fallback
    try {
        window.headerManager = new HeaderManager();
        
        // CORREÇÃO: Forçar atualização inicial do carrinho
        setTimeout(() => {
            if (window.headerManager && window.headerManager.updateCartBadge) {
                window.headerManager.updateCartBadge();
            }
        }, 500);
        
    } catch (error) {
        console.error('Erro na inicialização do HeaderManager:', error);
        
        // CORREÇÃO: Fallback básico para o menu
        setupFallbackMenu();
    }
});

// CORREÇÃO: Fallback caso o HeaderManager falhe
function setupFallbackMenu() {
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    const overlay = document.querySelector('.overlay') || createOverlay();
    
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', function() {
            mobileMenu.classList.toggle('active');
            overlay.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
        
        overlay.addEventListener('click', function() {
            mobileMenu.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
}

function createOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    document.body.appendChild(overlay);
    return overlay;
}

// CORREÇÃO: Funções globais para compatibilidade com código existente
window.headerHelpers = {
    updateCartBadge: function() {
        if (window.headerManager && window.headerManager.updateCartBadge) {
            window.headerManager.updateCartBadge();
        }
    },
    
    toggleMenu: function() {
        if (window.headerManager && window.headerManager.toggleMenu) {
            window.headerManager.toggleMenu();
        }
    }
};

// CORREÇÃO: Manter compatibilidade com código legado
window.updateCartBadge = window.headerHelpers.updateCartBadge;

// CORREÇÃO: Export para módulos (se necessário)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HeaderManager, headerHelpers: window.headerHelpers };
}

console.log('Header.js carregado - Menu universal e sistema de carrinho funcionais');