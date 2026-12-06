import com.example.backend.service.*; import java.util.*; import java.nio.file.*;
public class Val{public static void main(String[] a)throws Exception{var om=new tools.jackson.databind.ObjectMapper();
for(String f:a){ try{ Object o=om.readValue(Files.readString(Path.of(f)),Object.class);
 if(o instanceof Map m && m.get("content")!=null) o=m.get("content");
 List<Map<String,Object>> l= o instanceof List? (List)o : List.of(Map.of("nombre",f,"caracteristicas",o));
 Map<String,Integer> c=new TreeMap<>();
 for(var p:l){Map<String,Object> k=(Map)p.get("caracteristicas"); String r; try{r=""+FichaTecnicaV3Dispatcher.validateAndRoute(k);}catch(Exception e){r="INVALIDA "+e.getMessage();}
  c.merge(p.get("nombreCategoria")+"/"+(r.length()>8?"INVALIDA":r),1,Integer::sum); if(!r.equals("LEGACY"))System.out.println(p.get("idProducto")+" "+p.get("nombre")+" "+r);} System.out.println(c);
}catch(Exception e){System.out.println(f+" "+e);}}}}
