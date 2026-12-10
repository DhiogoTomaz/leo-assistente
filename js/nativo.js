/* Recursos do celular quando o Léo roda como app (Capacitor, iPhone e Android). No site, LEO_NATIVO é falso e nada daqui é usado.
   O arquivo js/capacitor.js só existe dentro do app: scripts/build-www.mjs o copia de @capacitor/core. */
var LEO_NATIVO=(function(){try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}})();
var leoPlugins={};
function leoPlataforma(){try{return LEO_NATIVO?Capacitor.getPlatform():'web'}catch(e){return 'web'}}
function leoPlugin(nome){if(!LEO_NATIVO)return null;if(nome in leoPlugins)return leoPlugins[nome];
 var p=null;try{if(Capacitor.isPluginAvailable(nome)&&Capacitor.registerPlugin)p=Capacitor.registerPlugin(nome)}catch(e){p=null}
 return leoPlugins[nome]=p}
