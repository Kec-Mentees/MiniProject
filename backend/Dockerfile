FROM maven:3.9-eclipse-temurin-21-alpine AS build

WORKDIR /workspace
COPY pom.xml .
COPY src ./src
RUN mvn -B -ntp -Dmaven.test.skip=true package

FROM eclipse-temurin:21-jre-alpine AS runtime

WORKDIR /app
COPY --from=build /workspace/target/civicsolve-backend-1.0.0.jar /app/civicsolve-backend.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/civicsolve-backend.jar"]
