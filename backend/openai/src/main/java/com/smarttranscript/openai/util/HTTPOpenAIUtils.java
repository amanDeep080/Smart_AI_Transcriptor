package com.smarttranscript.openai.util;

import com.smarttranscript.openai.model.BodyRequest;
import io.netty.handler.codec.http.DefaultHttpHeaders;
import io.netty.handler.ssl.SslContext;
import io.netty.handler.ssl.SslContextBuilder;
import io.netty.handler.ssl.util.InsecureTrustManagerFactory;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.tcp.TcpClient;

public class HTTPOpenAIUtils {
    private static final int BUFFER_SIZE = 100 * 1024 * 1024;

    public static String callOpenAIHandler(BodyRequest bodyRequest, String openAIPrompt) {
        String finalContent = null;

        try {
            if (bodyRequest != null) {
                String openApiHost = "https://10.173.0.6/openai/deployments/ci-gpt35turbo-16k";
                String openApiUri = "/chat/completions?api-version=2023-03-15-preview";
                String openApiKey = "e74eb12ce5164a4b93f9f1ff0c4929a9";
                String openApiModel = "gpt-3.5-turbo";

                JSONArray arr = new JSONArray();
                JSONObject systemMessage = new JSONObject();
                systemMessage.put("role", "system");
                systemMessage.put("content", openAIPrompt);

                JSONObject userTranscript = new JSONObject();
                userTranscript.put("role", "user");
                userTranscript.put("content", "Below is the transcribed Data: \\n " + bodyRequest.getTranscript());

                JSONObject userQuery = new JSONObject();
                userQuery.put("role", "user");
                userQuery.put("content", bodyRequest.getQuery());

                arr.put(systemMessage);
                arr.put(userTranscript);
                arr.put(userQuery);

                JSONObject obj = new JSONObject();
                obj.put("model", openApiModel);
                obj.put("messages", arr);
                obj.put("temperature", 0.7);

                WebClient webClient = buildWebClient(openApiHost);
                HttpHeaders headers = makeSafeHeader("api-key", openApiKey);
                headers.setContentType(MediaType.APPLICATION_JSON);

                // Create an WebClient and send the request
                String response = webClient.post()
                        .uri(openApiUri)
                        .headers(header -> header.addAll(headers))
                        .bodyValue(obj.toString())
                        .retrieve()
                        .bodyToMono(String.class)
                        .block();
                JSONObject finalObj = new JSONObject(response);

                finalContent = finalObj.getJSONArray("choices").getJSONObject(0).getJSONObject("message").get("content")
                        .toString();
                return finalContent;
            }

        } catch (Exception e) {
            return null;
        }

        return null;
    }

    private static HttpHeaders makeSafeHeader(String name, String value) {
        DefaultHttpHeaders safe_hdrs = new DefaultHttpHeaders();
        safe_hdrs.set(name, value);

        HttpHeaders new_hdr = new HttpHeaders();
        for (String a : safe_hdrs.names())
            new_hdr.set(a, safe_hdrs.get(name));

        return new_hdr;
    }

    private static WebClient buildWebClient(String baseUrl) {
        try {
            SslContext sslContext = SslContextBuilder
                    .forClient()
                    .trustManager(InsecureTrustManagerFactory.INSTANCE)
                    .build();
            TcpClient tcpClient = TcpClient.create().secure(sslContextSpec -> sslContextSpec.sslContext(sslContext));
            reactor.netty.http.client.HttpClient httpClient = reactor.netty.http.client.HttpClient.create().wiretap(false).secure(t -> t.sslContext(sslContext));

            return WebClient.builder().baseUrl(baseUrl)
                    .clientConnector(new ReactorClientHttpConnector(httpClient))
                    .exchangeStrategies(ExchangeStrategies.builder()
                            .codecs(configure -> configure.defaultCodecs().maxInMemorySize(BUFFER_SIZE)).build()).build();
        } catch (Exception e) {
            return null;
        }
    }
}