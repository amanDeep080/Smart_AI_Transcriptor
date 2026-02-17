package com.smarttranscript.openai.controller;

import com.smarttranscript.openai.model.BodyRequest;
import com.smarttranscript.openai.util.HTTPOpenAIUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RequestMapping("/open-ai/v1")
@RestController
public class OpenAIController {

    @Value("${OPEN_AI_PROMPT}")
    private String openAIPrompt;

    @PostMapping("/fetchAssistanceResponse")
    public ResponseEntity<Map<String, String>> fetchAssistanceResponse(@RequestBody BodyRequest body) {
        try {
            String openAIResponse = HTTPOpenAIUtils.callOpenAIHandler(body, openAIPrompt);
            Map response = new HashMap<String, String>();
            response.put("openAIResponse", openAIResponse);
            return new ResponseEntity<Map<String, String>>(response, HttpStatus.OK);
        } catch(Exception e) {
            return new ResponseEntity<Map<String, String>>(HttpStatus.BAD_REQUEST);
        }
    }
}
