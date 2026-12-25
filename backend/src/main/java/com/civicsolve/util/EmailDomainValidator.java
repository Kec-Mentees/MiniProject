package com.civicsolve.util;

import com.civicsolve.exception.ApiException;

import javax.naming.CommunicationException;
import javax.naming.NameNotFoundException;
import javax.naming.NamingException;
import javax.naming.directory.Attribute;
import javax.naming.directory.Attributes;
import javax.naming.directory.InitialDirContext;
import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Hashtable;

public final class EmailDomainValidator {
    private EmailDomainValidator() {}

    public static boolean hasMailRouting(String email) {
        int atIndex = email.lastIndexOf('@');
        if (atIndex < 1 || atIndex == email.length() - 1) return false;
        String domain = email.substring(atIndex + 1);

        Hashtable<String, String> environment = new Hashtable<>();
        environment.put("java.naming.factory.initial", "com.sun.jndi.dns.DnsContextFactory");
        environment.put("com.sun.jndi.dns.timeout.initial", "2000");
        environment.put("com.sun.jndi.dns.timeout.retries", "1");

        InitialDirContext context;
        try {
            context = new InitialDirContext(environment);
        } catch (CommunicationException e) {
            return hasSystemResolverAddress(domain);
        } catch (NamingException e) {
            throw unavailable();
        }

        try {
            Attributes attributes = context.getAttributes(domain, new String[]{"MX", "A", "AAAA"});
            Attribute mx = attributes.get("MX");
            if (mx != null && mx.size() > 0) {
                for (int i = 0; i < mx.size(); i++) {
                    String record = String.valueOf(mx.get(i)).trim();
                    String[] fields = record.split("\\s+");
                    if (fields.length >= 2 && !fields[1].equals(".")) return true;
                }
                return false;
            }
            return hasRecords(attributes.get("A")) || hasRecords(attributes.get("AAAA"));
        } catch (NameNotFoundException e) {
            return false;
        } catch (CommunicationException e) {
            return hasSystemResolverAddress(domain);
        } catch (NamingException e) {
            throw unavailable();
        } finally {
            try {
                context.close();
            } catch (NamingException e) {
                throw unavailable();
            }
        }
    }

    private static boolean hasSystemResolverAddress(String domain) {
        // JNDI queries DNS servers directly; fall back to the host resolver if that path is unavailable.
        try {
            return InetAddress.getAllByName(domain).length > 0;
        } catch (UnknownHostException e) {
            return false;
        }
    }

    private static ApiException unavailable() {
        return ApiException.unavailable("Email provider validation is temporarily unavailable. Please try again.");
    }

    private static boolean hasRecords(Attribute attribute) throws NamingException {
        return attribute != null && attribute.size() > 0;
    }
}
