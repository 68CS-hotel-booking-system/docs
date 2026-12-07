import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.*;
import java.security.MessageDigest;
public class S3Stub {
 static final Map<String,byte[]> objects=new ConcurrentHashMap<>();
 static final List<String> events=Collections.synchronizedList(new ArrayList<>());
 static volatile int delay=0;
 public static void main(String[] args)throws Exception{
  var server=HttpServer.create(new InetSocketAddress(8080),0);server.setExecutor(Executors.newFixedThreadPool(12));
  server.createContext("/",x->{try{
   String p=x.getRequestURI().getPath(),m=x.getRequestMethod();byte[] response=new byte[0];int status=200;
   if(p.equals("/__delay")){delay=Integer.parseInt(x.getRequestURI().getQuery().split("=")[1]);response=("{\"delayMs\":"+delay+"}").getBytes(StandardCharsets.UTF_8);}
   else if(p.equals("/__state")){String keys=String.join(",",objects.keySet().stream().sorted().map(k->"\""+k+"\"").toList());String ev; synchronized(events){ev=String.join(",",events);}response=("{\"objects\":"+objects.size()+",\"keys\":["+keys+"],\"events\":["+ev+"]}").getBytes(StandardCharsets.UTF_8);}
   else if(m.equals("PUT")){byte[] bytes=x.getRequestBody().readAllBytes();events.add("{\"type\":\"put-start\",\"key\":\""+p+"\",\"at\":"+System.currentTimeMillis()+"}");int wait=delay;if(wait>0)Thread.sleep(wait);objects.put(p,bytes);events.add("{\"type\":\"put-commit\",\"key\":\""+p+"\",\"at\":"+System.currentTimeMillis()+"}");x.getResponseHeaders().add("ETag","\""+HexFormat.of().formatHex(MessageDigest.getInstance("MD5").digest(bytes))+"\"");}
   else if(m.equals("DELETE")){objects.remove(p);events.add("{\"type\":\"delete\",\"key\":\""+p+"\",\"at\":"+System.currentTimeMillis()+"}");status=204;}
   else if(m.equals("GET")){response=objects.get(p);if(response==null){response=new byte[0];status=404;}}
   if(status==204){x.sendResponseHeaders(status,-1);}else{x.sendResponseHeaders(status,response.length);x.getResponseBody().write(response);}
  }catch(Exception e){System.err.println(e.getClass().getSimpleName()+": "+e.getMessage());}finally{x.close();}});
  server.start();System.out.println("Synthetic S3 test double listening on 8080");
 }
}
