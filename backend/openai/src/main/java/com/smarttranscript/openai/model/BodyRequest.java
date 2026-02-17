package com.smarttranscript.openai.model;

import lombok.Data;
import lombok.ToString;

@Data
@ToString
public class BodyRequest {
    private String transcript;
    private String query;
}
