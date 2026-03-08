(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
            return;
        }
        fn();
    }

    function qs(selector, root) {
        return (root || document).querySelector(selector);
    }

    function qsa(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function initSmoothAnchors() {
        qsa('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                var raw = link.getAttribute('href');
                if (!raw || raw === '#') {
                    return;
                }

                var targetId = raw.slice(1);
                var target = document.getElementById(targetId) || qs('[name="' + targetId + '"]');
                if (!target) {
                    return;
                }

                event.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                history.replaceState(null, '', raw);
            });
        });
    }

    function initMenu() {
        var burger = qs('.tmenu-mobile .t-menuburger');
        var nav = qs('.t228[data-menu="yes"]');
        if (!burger || !nav) {
            return;
        }

        function setMenuOpen(isOpen) {
            burger.classList.toggle('t-menuburger-opened', isOpen);
            burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            nav.classList.toggle('tmenu-mobile__menucontent_hidden', !isOpen);
            document.body.style.overflow = isOpen ? 'hidden' : '';
        }

        burger.addEventListener('click', function () {
            var isOpen = !burger.classList.contains('t-menuburger-opened');
            setMenuOpen(isOpen);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                setMenuOpen(false);
            }
        });

        document.addEventListener('click', function (event) {
            if (window.innerWidth > 980) {
                return;
            }
            if (!nav.contains(event.target) && !burger.contains(event.target)) {
                setMenuOpen(false);
            }
        });

        qsa('.t228__list .t-menu__link-item', nav).forEach(function (link) {
            link.addEventListener('click', function () {
                var hasSubmenu = link.classList.contains('t-menusub__target-link');
                if (!hasSubmenu && window.innerWidth <= 980) {
                    setMenuOpen(false);
                }
            });
        });
    }

    function initSubmenus() {
        function openMenu(menu, trigger) {
            if (!menu) {
                return;
            }
            menu.style.display = 'block';
            menu.style.opacity = '1';
            trigger.setAttribute('aria-expanded', 'true');
        }

        function closeMenu(menu, trigger) {
            if (!menu) {
                return;
            }
            menu.style.opacity = '0';
            menu.style.display = 'none';
            trigger.setAttribute('aria-expanded', 'false');
        }

        qsa('.t-menusub__target-link[data-menu-submenu-hook]').forEach(function (trigger) {
            var hook = trigger.getAttribute('data-menu-submenu-hook');
            if (!hook) {
                return;
            }

            var submenu = qs('.t-menusub[data-submenu-hook="' + hook + '"]');
            var menu = submenu ? qs('.t-menusub__menu', submenu) : null;
            if (!menu) {
                return;
            }

            trigger.setAttribute('aria-haspopup', 'true');
            trigger.setAttribute('aria-expanded', 'false');
            if (!trigger.getAttribute('href')) {
                trigger.setAttribute('href', '#');
            }

            trigger.addEventListener('click', function (event) {
                if (window.innerWidth > 980) {
                    return;
                }
                event.preventDefault();
                var isOpen = menu.style.display === 'block';
                if (isOpen) {
                    closeMenu(menu, trigger);
                } else {
                    openMenu(menu, trigger);
                }
            });

            var li = trigger.closest('li');
            if (li) {
                li.addEventListener('mouseenter', function () {
                    if (window.innerWidth > 980) {
                        openMenu(menu, trigger);
                    }
                });
                li.addEventListener('mouseleave', function () {
                    if (window.innerWidth > 980) {
                        closeMenu(menu, trigger);
                    }
                });
            }

            trigger.addEventListener('focus', function () {
                if (window.innerWidth > 980) {
                    openMenu(menu, trigger);
                }
            });
            trigger.addEventListener('blur', function () {
                if (window.innerWidth > 980) {
                    window.setTimeout(function () {
                        var active = document.activeElement;
                        if (!submenu.contains(active)) {
                            closeMenu(menu, trigger);
                        }
                    }, 50);
                }
            });
        });
    }

    function initAnimations() {
        var animated = qsa('.t-animate:not(.t-animate_started)');
        if (!animated.length) {
            return;
        }

        if (!('IntersectionObserver' in window)) {
            animated.forEach(function (el) { el.classList.add('t-animate_started'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) {
                    return;
                }
                entry.target.classList.add('t-animate_started');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.2 });

        animated.forEach(function (el) { observer.observe(el); });
    }

    function initResponsiveZeroBlocks() {
        function getScreenKey(width) {
            if (width <= 639) {
                return '320';
            }
            if (width <= 1199) {
                return '640';
            }
            return null;
        }

        function getDataValue(el, key, screenKey) {
            if (screenKey) {
                var responsive = el.getAttribute('data-' + key + '-res-' + screenKey + '-value');
                if (responsive !== null && responsive !== '') {
                    return responsive;
                }
            }
            return el.getAttribute('data-' + key + '-value');
        }

        function withUnit(value, unit) {
            if (value === null || value === '') {
                return null;
            }
            if (/^-?\d+(\.\d+)?$/.test(value)) {
                return value + (unit || 'px');
            }
            return value;
        }

        function applyElementStyles(el, screenKey) {
            if (!el.dataset.codexBaseStyle) {
                el.dataset.codexBaseStyle = el.getAttribute('style') || '';
            }

            if (!screenKey) {
                el.setAttribute('style', el.dataset.codexBaseStyle);
                return;
            }

            el.setAttribute('style', el.dataset.codexBaseStyle);
            var style = el.style;
            var top = withUnit(getDataValue(el, 'field-top', screenKey), getDataValue(el, 'field-topunits', screenKey) || 'px');
            var left = withUnit(getDataValue(el, 'field-left', screenKey), getDataValue(el, 'field-leftunits', screenKey) || 'px');
            var width = withUnit(getDataValue(el, 'field-width', screenKey), getDataValue(el, 'field-widthunits', screenKey) || 'px');
            var height = withUnit(getDataValue(el, 'field-height', screenKey), getDataValue(el, 'field-heightunits', screenKey) || 'px');

            if (top) { style.top = top; }
            if (left) { style.left = left; }
            if (width) { style.width = width; }
            if (height && height !== 'auto') { style.height = height; }

            var atom = el.querySelector('.tn-atom');
            if (atom) {
                var fontSize = getDataValue(el, 'field-fontsize', screenKey);
                if (fontSize) {
                    atom.style.fontSize = withUnit(fontSize, 'px');
                }
            }
        }

        function applyArtboardHeight(screenKey) {
            qsa('.t396').forEach(function (rec) {
                var artboard = qs('.t396__artboard', rec);
                if (!artboard) {
                    return;
                }
                var baseHeight = artboard.getAttribute('data-artboard-height');
                var resHeight = screenKey ? artboard.getAttribute('data-artboard-height-res-' + screenKey) : null;
                var height = resHeight || baseHeight;
                if (!height) {
                    return;
                }
                var h = withUnit(height, 'px');
                artboard.style.height = h;
                var carrier = qs('.t396__carrier', rec);
                var filter = qs('.t396__filter', rec);
                if (carrier) { carrier.style.height = h; }
                if (filter) { filter.style.height = h; }
            });
        }

        function applyResponsiveLayout() {
            var screenKey = getScreenKey(window.innerWidth || document.documentElement.clientWidth);
            qsa('.t396 .tn-elem').forEach(function (el) {
                applyElementStyles(el, screenKey);
            });
            applyArtboardHeight(screenKey);
        }

        var rafToken = null;
        function onResize() {
            if (rafToken !== null) {
                window.cancelAnimationFrame(rafToken);
            }
            rafToken = window.requestAnimationFrame(function () {
                applyResponsiveLayout();
                rafToken = null;
            });
        }

        applyResponsiveLayout();
        window.addEventListener('resize', onResize);
        window.addEventListener('orientationchange', onResize);
    }

    function initForms() {
        function clearFieldError(input) {
            var group = input.closest('.t-input-group');
            if (!group) {
                return;
            }
            var error = qs('.t-input-error', group);
            if (error) {
                error.textContent = '';
                error.style.display = 'none';
            }
            input.removeAttribute('aria-invalid');
        }

        function setFieldError(input, text) {
            var group = input.closest('.t-input-group');
            if (!group) {
                return;
            }
            var error = qs('.t-input-error', group);
            if (error) {
                error.textContent = text;
                error.style.display = 'block';
            }
            input.setAttribute('aria-invalid', 'true');
        }

        function toggleGlobalError(form, message) {
            qsa('.js-errorbox-all', form).forEach(function (box) {
                box.style.display = message ? 'block' : 'none';
                var p = qs('.js-rule-error-all', box);
                if (p) {
                    p.textContent = message || '';
                }
            });
        }

        function toggleSuccess(form, show, text) {
            var success = qs('.js-successbox', form);
            if (!success) {
                return;
            }
            if (text) {
                success.textContent = text;
            }
            success.style.display = show ? 'block' : 'none';
        }

        qsa('form.t-form').forEach(function (form) {
            form.noValidate = true;

            qsa('.js-errorbox-close', form).forEach(function (btn) {
                btn.addEventListener('click', function () {
                    toggleGlobalError(form, '');
                });
            });

            qsa('input, textarea, select', form).forEach(function (input) {
                input.removeAttribute('fdprocessedid');
                input.addEventListener('input', function () { clearFieldError(input); });
                input.addEventListener('change', function () { clearFieldError(input); });
            });

            form.addEventListener('submit', function (event) {
                event.preventDefault();
                toggleGlobalError(form, '');
                toggleSuccess(form, false);

                var errors = 0;
                qsa('input, textarea, select', form).forEach(function (input) {
                    if (input.type === 'hidden' || input.disabled) {
                        return;
                    }

                    clearFieldError(input);
                    var value = (input.value || '').trim();
                    var required = input.getAttribute('data-tilda-req') === '1' || input.required;
                    var rule = input.getAttribute('data-tilda-rule');

                    if (required && !value) {
                        setFieldError(input, 'This field is required.');
                        errors += 1;
                        return;
                    }

                    if (value && (rule === 'email' || input.type === 'email')) {
                        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
                        if (!emailOk) {
                            setFieldError(input, 'Enter a valid email address.');
                            errors += 1;
                            return;
                        }
                    }

                    if (value && rule === 'name' && value.length < 2) {
                        setFieldError(input, 'Name is too short.');
                        errors += 1;
                    }
                });

                if (errors > 0) {
                    toggleGlobalError(form, 'Please fix the highlighted fields.');
                    return;
                }

                var submit = qs('button[type="submit"], .t-submit', form);
                var originalSubmitText = submit ? submit.textContent : '';
                if (submit) {
                    submit.disabled = true;
                    submit.textContent = 'Sending...';
                }

                var action = form.getAttribute('action') || '';
                var method = (form.getAttribute('method') || 'POST').toUpperCase();
                var formData = new FormData(form);

                function onDone(ok) {
                    if (submit) {
                        submit.disabled = false;
                        submit.textContent = originalSubmitText;
                    }
                    if (ok) {
                        toggleSuccess(form, true, 'Your message has been sent.');
                        form.reset();
                    } else {
                        toggleGlobalError(form, 'Failed to send. Please try again later.');
                    }
                }

                if (!action) {
                    onDone(false);
                    return;
                }

                var actionUrl;
                try {
                    actionUrl = new URL(action, window.location.href);
                } catch (e) {
                    onDone(false);
                    return;
                }

                var isCrossOrigin = actionUrl.origin !== window.location.origin;
                fetch(actionUrl.toString(), {
                    method: method,
                    body: formData,
                    mode: isCrossOrigin ? 'no-cors' : 'same-origin',
                    credentials: 'omit'
                }).then(function () {
                    onDone(true);
                }).catch(function () {
                    onDone(false);
                });
            });
        });
    }

    ready(function () {
        initResponsiveZeroBlocks();
        initSmoothAnchors();
        initMenu();
        initSubmenus();
        initAnimations();
        initForms();
    });
})();
